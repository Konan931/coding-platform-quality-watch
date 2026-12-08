// Copies static evidence, snippets and the playground into site/public before dev or build.
// site/public is generated and git-ignored; the repository folders stay the single source of truth.
import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const publicDir = join(root, "site", "public");

await rm(publicDir, { recursive: true, force: true });
await mkdir(publicDir, { recursive: true });

for (const folder of ["evidence", "snippets", "playground"]) {
  await cp(join(root, folder), join(publicDir, folder), { recursive: true });
}

console.log("Prepared site/public: evidence, snippets, playground.");
