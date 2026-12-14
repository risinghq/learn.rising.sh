import { join } from "node:path";
import type { Course } from "../course";
import { Fail } from "../fail";
import { notice } from "../notice";
import { run } from "../run";
import { onPath } from "../tools";
import { runtime } from "./runtimes";

function binary(env: string): string {
  return process.platform === "win32"
    ? join(env, "Scripts", "python.exe")
    : join(env, "bin", "python");
}

async function build(course: Course, staging: string): Promise<void> {
  if (!onPath("uv")) {
    throw new Fail(
      "This course runs Python through uv, which is not installed. Install it, then try again:\n  curl -LsSf https://astral.sh/uv/install.sh | sh",
    );
  }
  notice(
    `Installing the packages the ${course.title} course uses. This takes a few minutes.`,
  );
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && key !== "UV_LOCKED") env[key] = value;
  }
  env.UV_PROJECT_ENVIRONMENT = staging;
  const args = ["sync", "--quiet", "--frozen", "--no-install-project"];
  const done = await run(
    "uv",
    [...args, "--project", join(course.folder, "runtime")],
    { env },
  );
  if (done.code !== 0) {
    const why = (done.error ?? done.stderr).trim();
    throw new Fail(
      `Could not prepare the course's Python environment.\n${why}`,
    );
  }
}

export async function interpreter(course: Course): Promise<string> {
  if (!course.runtime) throw new Fail(`${course.slug} does not use Python.`);
  return binary(await runtime(course, (staging) => build(course, staging)));
}
