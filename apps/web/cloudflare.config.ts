import { bindings, defineConfig } from "cf/config";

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
      COURSES: bindings.r2({ name: "learn-courses" }),
      DB: bindings.d1({
        name: "learn",
        id: "d9b9ff5b-f28e-4312-9062-fc236aca4ea3",
      }),
      // A namespace id is account-wide, so another Worker that reused one would share its
      // counters.
      SIGN_IN_LIMIT: bindings.rateLimit({
        namespace: "7101",
        simple: { limit: 60, period: 60 },
      }),
      RESULTS_LIMIT: bindings.rateLimit({
        namespace: "7102",
        simple: { limit: 60, period: 60 },
      }),
      // A declared secret blocks the deploy until it is set, so the optional GOOGLE_* pair
      // stays undeclared.
      BETTER_AUTH_SECRET: bindings.secret(),
      GITHUB_CLIENT_ID: bindings.secret(),
      GITHUB_CLIENT_SECRET: bindings.secret(),
    },
  },
});
