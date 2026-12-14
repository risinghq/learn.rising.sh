import { cloudflare } from "@cloudflare/vite-plugin";
import solid from "@solidjs/vite-plugin";
import { fileRoutes } from "filesystem-routing/vite";
import { defineConfig } from "vite";

// Solid SSR in a Worker, which reads courses from R2. The Cloudflare plugin hosts Solid's ssr
// environment in workerd, in dev and in the build.
export default defineConfig({
  css: { modules: { localsConvention: "camelCaseOnly" } },
  // The Python worker imports Pyodide at run time, which a classic worker cannot do.
  worker: { format: "es" },
  plugins: [
    fileRoutes({ httpMethods: true }),
    solid({
      // "async" sends one finished document, so <Title> and <Meta> land in <head>.
      start: { middleware: "./src/middleware.ts", renderMode: "async" },
      ssr: true,
      serverFunctions: { serverSetup: "./src/server-config.ts" },
    }),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
  ],
});
