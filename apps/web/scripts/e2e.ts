import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

/**
 * Starts vite, waits for it, runs the browser tests against it and stops it.
 * `E2E_BROWSER=webkit` runs them in Safari's engine instead of the installed Chrome.
 */
const PORT = process.env.E2E_PORT ?? "5183";
const WEBKIT_PORT = process.env.E2E_WEBKIT_PORT ?? "5184";
const url = `http://localhost:${PORT}`;

/** The signing secret is the only local secret the tests need, so a fresh checkout makes one. */
if (!existsSync(".dev.vars"))
  writeFileSync(
    ".dev.vars",
    `BETTER_AUTH_SECRET=${randomBytes(32).toString("hex")}\n`,
  );
const learners = execFileSync("bun", ["scripts/fixtures.ts", "--local"], {
  encoding: "utf8",
});

/**
 * WebKit needs system libraries few Linux desktops have, so it runs in Playwright's image.
 * The image has the browsers and no Playwright; mounting ours keeps server and client on one version.
 */
function startWebkit(): string {
  const manifest = createRequire(import.meta.url).resolve(
    "playwright-core/package.json",
  );
  const { version } = JSON.parse(readFileSync(manifest, "utf8")) as {
    version: string;
  };
  const docker = "run --rm --detach --init --ipc=host --network=host";
  const command = `node /playwright/cli.js run-server --host 127.0.0.1 --port ${WEBKIT_PORT}`;
  return execFileSync(
    "docker",
    [
      ...docker.split(" "),
      `--volume=${dirname(manifest)}:/playwright:ro`,
      `mcr.microsoft.com/playwright:v${version}-noble`,
      ...command.split(" "),
    ],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
  ).trim();
}

const container =
  process.env.E2E_BROWSER === "webkit" ? startWebkit() : undefined;
const server = spawn("vite", ["--port", PORT, "--strictPort"], {
  stdio: "inherit",
});
let exited = false;
server.on("exit", () => {
  exited = true;
});

async function ready(address: string, until: number): Promise<void> {
  if (exited) throw new Error("vite exited before it answered");
  if (Date.now() > until)
    throw new Error(`${address} did not answer within 60 s`);
  const up = await fetch(address).then(
    (r) => r.ok,
    () => false,
  );
  if (up) return;
  await sleep(500);
  return ready(address, until);
}

function runTests(): Promise<number> {
  const webkit = container && { E2E_WEBKIT: `ws://127.0.0.1:${WEBKIT_PORT}/` };
  return new Promise((resolve) => {
    const tests = spawn(
      "bun",
      ["test", "e2e", "--parallel=3", "--timeout", "90000"],
      {
        stdio: "inherit",
        env: {
          ...process.env,
          ...webkit,
          E2E_URL: url,
          E2E_LEARNERS: learners,
        },
      },
    );
    tests.on("exit", (code) => resolve(code ?? 1));
  });
}

let code = 1;
try {
  const until = Date.now() + 60_000;
  await Promise.all([
    ready(url, until),
    container && ready(`http://127.0.0.1:${WEBKIT_PORT}/`, until),
  ]);
  code = await runTests();
} finally {
  server.kill();
  if (container) execFileSync("docker", ["stop", container]);
}
process.exit(code);
