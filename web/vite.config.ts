import { fileURLToPath } from "node:url";
import solid from "@solidjs/vite-plugin";
import { defineConfig, type UserConfig } from "vite";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// What `rising read` listens on (cli/src/rising/reader/server.py); `vite` in dev mode forwards
// the course data to it.
const LOCAL_SERVER = "http://127.0.0.1:8137";

// Three builds share the components (Vite reserves the mode name "local" for .env files):
//   --mode reader  the app `rising read` serves, into the package (index.html, client render);
//   --mode public  the public and catalog entries into dist, with a manifest for the prerender;
//   --ssr src/prerender.tsx   the server bundle that prerenders the public pages, into .ssr.
export default defineConfig(({ command, mode, isSsrBuild }): UserConfig => {
  if (isSsrBuild) {
    return {
      plugins: [solid({ ssr: true })],
      build: { outDir: here(".ssr"), emptyOutDir: true },
      ssr: { noExternal: true },
    };
  }
  if (mode === "public") {
    return {
      plugins: [solid({ ssr: true })],
      build: {
        outDir: here("dist"),
        emptyOutDir: true,
        manifest: true,
        rolldownOptions: {
          input: {
            public: here("src/entries/public.tsx"),
            catalog: here("src/entries/catalog.tsx"),
          },
        },
      },
    };
  }
  if (command === "build" && mode !== "reader") {
    throw new Error(
      `vite build needs --mode reader or --mode public, not ${mode}`,
    );
  }
  return {
    plugins: [solid()],
    build: { outDir: here("../cli/src/rising/reader/app"), emptyOutDir: true },
    server: { proxy: { "/api": LOCAL_SERVER, "/figures": LOCAL_SERVER } },
  };
});
