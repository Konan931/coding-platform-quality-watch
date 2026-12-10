// Checks the built site in dist/: internal links resolve, and every page passes axe (WCAG 2.2 A/AA)
// in dark and light themes. Optional: --screenshots=<dir> writes full-page screenshots of key pages.
import { createReadStream, existsSync, statSync } from "node:fs";
import { mkdir, readdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const screenshotArg = process.argv.find((arg) => arg.startsWith("--screenshots="));
const screenshotDir = screenshotArg ? screenshotArg.split("=")[1] : null;

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff"
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  let file = join(dist, clean);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  return existsSync(file) ? file : null;
}

async function htmlPages(dir = dist) {
  const pages = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && !["_astro", "playground", "evidence", "snippets"].includes(entry.name)) pages.push(...await htmlPages(path));
    else if (entry.name === "index.html") pages.push("/" + relative(dist, dir).split(sep).join("/") + (dir === dist ? "" : "/"));
  }
  return pages.map((p) => p.replace("//", "/"));
}

const server = createServer((req, res) => {
  const file = resolveFile(req.url ?? "/");
  if (!file) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const failures = [];
const pages = await htmlPages();

// 1. Internal links and assets.
for (const page of pages) {
  const html = await readFile(resolveFile(page), "utf8");
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (!resolveFile(href)) failures.push(`${page}: broken internal link ${href}`);
  }
}

// 2. Accessibility in both themes.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let violationsTotal = 0;
for (const theme of ["dark", "light"]) {
  const context = await browser.newContext({ colorScheme: theme });
  const page = await context.newPage();
  for (const path of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const violation of result.violations) {
      violationsTotal++;
      const targets = violation.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ");
      failures.push(`${theme} ${path}: [${violation.id}] ${violation.help} (${violation.nodes.length}x) ${targets}`);
    }
  }
  if (screenshotDir) {
    await mkdir(screenshotDir, { recursive: true });
    for (const [name, path] of [["home", "/"], ["finding", "/findings/MIMO-JS-0001/"], ["platform", "/platforms/mimo/"], ["compare", "/compare/?persona=first-timer"], ["persona", "/personas/security-learner/"]]) {
      for (const [device, viewport] of [["desktop", { width: 1280, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
        await page.setViewportSize(viewport);
        await page.goto(base + path, { waitUntil: "networkidle" });
        await page.screenshot({ path: join(screenshotDir, `${name}-${theme}-${device}.png`), fullPage: device === "desktop" });
      }
    }
  }
  await context.close();
}
await browser.close();
server.close();

if (failures.length > 0) {
  console.error(`Site check failed (${pages.length} pages, ${violationsTotal} accessibility violations):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Site check passed: ${pages.length} pages, links resolve, no axe violations in dark and light themes.`);
}
