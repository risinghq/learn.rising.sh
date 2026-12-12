import { fileURLToPath } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import solid from "@solidjs/vite-plugin";
import { fileRoutes } from "filesystem-routing/vite";
import { defineConfig, type UserConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// What `rising read` listens on (cli/src/rising/reader/server.py); `vite --mode reader` forwards
// the course data to it.
const LOCAL_SERVER = "http://127.0.0.1:8137";

// Two apps share the components (Vite reserves the mode name "local" for .env files):
//   default        the site: Solid SSR in a Worker, which reads courses from R2. The Cloudflare
//                  plugin hosts Solid's ssr environment in workerd, in dev and in the build.
//   --mode reader  the app `rising read` serves, into the Python package (index.html, client
//                  render). It goes once the terminal UI replaces it.
export default defineConfig(({ mode }): UserConfig => {
  if (mode === "reader") {
    // Its own root, so the site never serves this index.html.
    return {
      root: here("reader"),
      plugins: [solid()],
      build: {
        outDir: here("../cli/src/rising/reader/app"),
        emptyOutDir: true,
      },
      server: { proxy: { "/api": LOCAL_SERVER, "/figures": LOCAL_SERVER } },
    };
  }
  return {
    plugins: [
      fileRoutes({ httpMethods: true, types: true }),
      solid({
        // "async" sends one finished document, so <Title> and <Meta> land in <head>.
        start: { middleware: "./src/middleware.ts", renderMode: "async" },
        ssr: true,
        serverFunctions: { serverSetup: "./src/server-config.ts" },
      }),
      cloudflare({ viteEnvironment: { name: "ssr" } }),
    ],
  };
});
