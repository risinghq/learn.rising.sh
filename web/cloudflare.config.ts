import { defineConfig, exports } from "cf/config";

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
    // The accounts-and-runner Worker that held these classes is gone. The
    // tombstones delete their namespaces on the next deploy. They hold only the
    // rate-limit and budget counters. Remove them once a deploy reports them stale.
    exports: {
      Runner: exports.durableObject({ state: "deleted" }),
      RateLimiter: exports.durableObject({ state: "deleted" }),
      Budget: exports.durableObject({ state: "deleted" }),
    },
  },
});
