import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Course } from "../course";
import { dir } from "../dirs";
import { Fail } from "../fail";
import { notice } from "../notice";
import { run } from "../run";
import { onPath } from "../tools";

function binary(env: string): string {
  return process.platform === "win32"
    ? join(env, "Scripts", "python.exe")
    : join(env, "bin", "python");
}

async function build(course: Course, target: string): Promise<void> {
  if (!onPath("uv")) {
    throw new Fail(
      "This course runs Python through uv, which is not installed. Install it, then try again:\n  curl -LsSf https://astral.sh/uv/install.sh | sh",
    );
  }
  notice(
    `Preparing the Python environment for ${course.title}. The first time takes a few minutes.`,
  );
  const staging = `${target}.${process.pid}`;
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && key !== "UV_LOCKED") env[key] = value;
  }
  env.UV_PROJECT_ENVIRONMENT = staging;
  rmSync(staging, { recursive: true, force: true });
  try {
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
    writeFileSync(join(staging, ".ready"), "");
    renameSync(staging, target);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function prune(slug: string, keep: string): void {
  const root = join(dir("cache"), "runtimes");
  for (const name of readdirSync(root)) {
    if (name.startsWith(`${slug}-`) && !name.includes(".") && name !== keep) {
      rmSync(join(root, name), { recursive: true, force: true });
    }
  }
}

export async function interpreter(course: Course): Promise<string> {
  if (!course.runtime) throw new Fail(`${course.slug} does not use Python.`);
  const name = `${course.slug}-${course.runtime}`;
  const target = join(dir("cache"), "runtimes", name);
  if (!existsSync(join(target, ".ready"))) {
    mkdirSync(join(dir("cache"), "runtimes"), { recursive: true });
    await build(course, target);
    prune(course.slug, name);
  }
  return binary(target);
}
