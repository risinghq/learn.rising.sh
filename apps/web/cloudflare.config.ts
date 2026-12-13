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
      // Accounts and progress. Its schema is the SQL under migrations/, applied in order by
      // `mise run deploy`, and to the local database by `mise run dev`.
      DB: bindings.d1({
        name: "learn",
        id: "d9b9ff5b-f28e-4312-9062-fc236aca4ea3",
      }),
      // Rate limits, counted per Cloudflare location (src/server/limits.ts). A namespace id is
      // account-wide, so another Worker that reused one would share its counters.
      SIGN_IN_LIMIT: bindings.rateLimit({
        namespace: "7101",
        simple: { limit: 60, period: 60 },
      }),
      RESULTS_LIMIT: bindings.rateLimit({
        namespace: "7102",
        simple: { limit: 60, period: 60 },
      }),
      // A declared secret blocks the deploy until it is set. The GOOGLE_CLIENT_ID and
      // GOOGLE_CLIENT_SECRET pair is optional, so it stays undeclared; src/server/auth.ts offers
      // Google once both are set on the Worker.
      BETTER_AUTH_SECRET: bindings.secret(),
      GITHUB_CLIENT_ID: bindings.secret(),
      GITHUB_CLIENT_SECRET: bindings.secret(),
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
