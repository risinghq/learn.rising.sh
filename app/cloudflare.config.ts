import { bindings, defineConfig, exports } from "cf/config";

// The site's host. CI's smoke check reads it from this line.
const HOME_HOST = "learn.rising.sh";

export default defineConfig({
  worker: {
    name: "duo",
    domains: [HOME_HOST],
    workersDev: false,
    compatibilityDate: "2026-10-01",
    entrypoint: "./src/worker.ts",
    env: {
      // The compiled courses, one immutable folder per revision and courses/index.json
      // (packages/course/src/build.ts). `mise run publish` writes it.
      COURSES: bindings.r2({ name: "learn-courses" }),
    },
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
