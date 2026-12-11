import { defineConfig } from "cf/config";

// The host of the read-only copy of the courses.
const HOME_HOST = "learn.rising.sh";

export default defineConfig({
  worker: {
    name: "duo",
    // The Worker is served only on the site's domain.
    domains: [HOME_HOST],
    workersDev: false,
    compatibilityDate: "2026-10-01",
    // The site is static files (wrangler.config.ts): no Worker code runs.
    assets: { htmlHandling: "auto-trailing-slash" },
  },
});
