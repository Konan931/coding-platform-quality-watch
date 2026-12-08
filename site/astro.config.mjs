import { defineConfig } from "astro/config";

// Static observatory: every page is prerendered from the repository's JSON data.
export default defineConfig({
  site: "https://coding-platform-quality-watch.vercel.app",
  outDir: "../dist",
  trailingSlash: "always",
  build: { format: "directory" },
  devToolbar: { enabled: false }
});
