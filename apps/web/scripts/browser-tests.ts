import { spawn } from "node:child_process";

/** Runs the browser tests with `env` added to this process's, and gives their exit code. */
export function browserTests(env: Record<string, string>): Promise<number> {
  return new Promise((resolve) => {
    const tests = spawn(
      "bun",
      ["test", "e2e", "--parallel=3", "--timeout", "90000"],
      { stdio: "inherit", env: { ...process.env, ...env } },
    );
    tests.on("exit", (code) => resolve(code ?? 1));
  });
}
