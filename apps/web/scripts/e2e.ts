import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

/** Starts vite, waits for it, runs the browser tests against it and stops it. */
const PORT = process.env.E2E_PORT ?? "5183";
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

const server = spawn("vite", ["--port", PORT, "--strictPort"], {
  stdio: "inherit",
});
let exited = false;
server.on("exit", () => {
  exited = true;
});

async function ready(until: number): Promise<void> {
  if (exited) throw new Error("vite exited before it answered");
  if (Date.now() > until) throw new Error("vite did not answer within 60 s");
  const up = await fetch(url).then(
    (r) => r.ok,
    () => false,
  );
  if (up) return;
  await sleep(500);
  return ready(until);
}

function runTests(): Promise<number> {
  return new Promise((resolve) => {
    const tests = spawn("bun", ["test", "e2e", "--timeout", "90000"], {
      stdio: "inherit",
      env: { ...process.env, E2E_URL: url, E2E_LEARNERS: learners },
    });
    tests.on("exit", (code) => resolve(code ?? 1));
  });
}

let code = 1;
try {
  await ready(Date.now() + 60_000);
  code = await runTests();
} finally {
  server.kill();
}
process.exit(code);
