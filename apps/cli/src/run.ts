import { spawn } from "node:child_process";

export type Ran = {
  /** Null when the program did not start or was killed. */
  code: number | null;
  stdout: string;
  stderr: string;
  /** Why it did not start, such as ENOENT. */
  error: string | null;
  timedOut: boolean;
};

export type RunOptions = {
  cwd?: string;
  env?: Record<string, string>;
  /** Milliseconds. */
  timeout?: number;
};

export function environment(
  extra: Record<string, string> = {},
): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  return { ...env, ...extra };
}

export function run(
  command: string,
  args: string[],
  options: RunOptions = {},
): Promise<Ran> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    let error: string | null = null;
    let timedOut = false;
    const timer =
      options.timeout === undefined
        ? undefined
        : setTimeout(() => {
            timedOut = true;
            child.kill("SIGKILL");
          }, options.timeout);
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
    child.on("error", (failure: Error) => (error = failure.message));
    child.on("close", (code: number | null) => {
      if (timer !== undefined) clearTimeout(timer);
      resolve({ code, stdout, stderr, error, timedOut });
    });
  });
}
