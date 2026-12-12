// A course's Python environment: the uv project in the course's `runtime/` folder, synced from
// its lock with the qgcheck grader added. One environment per lock and grader, built once into
// the cache and replaced whole, so a half-built one is never used.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Course } from "./course";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { say } from "./messages";
import { SITE } from "./site";
import { onPath } from "./tools";

// Course tests point RISING_GRADER at the checkout's qgcheck folder.
const GRADER =
  process.env.RISING_GRADER || `${SITE}/dl/qgcheck-0.0.0-py3-none-any.whl`;

export function project(course: Course): string | undefined {
  const folder = join(course.folder, "runtime");
  return existsSync(join(folder, "uv.lock")) ? folder : undefined;
}

function interpreter(env: string): string {
  return process.platform === "win32"
    ? join(env, "Scripts", "python.exe")
    : join(env, "bin", "python");
}

function digest(folder: string): string {
  const hash = createHash("sha256").update(GRADER);
  for (const file of ["pyproject.toml", "uv.lock"])
    hash.update(readFileSync(join(folder, file)));
  return hash.digest("hex").slice(0, 12);
}

function run(
  course: Course,
  args: string[],
  env: Record<string, string>,
): void {
  const done = spawnSync("uv", args, { stdio: "inherit", env });
  if (done.error || done.status !== 0)
    throw new Fail(say(course.lang, "env_failed"));
}

function build(course: Course, folder: string, target: string): void {
  if (!onPath("uv")) throw new Fail(say(course.lang, "no_uv"));
  console.error(say(course.lang, "preparing", { course: course.title }));
  const staging = `${target}.${process.pid}`;
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && key !== "UV_LOCKED") env[key] = value;
  }
  env.UV_PROJECT_ENVIRONMENT = staging;
  rmSync(staging, { recursive: true, force: true });
  try {
    run(
      course,
      [
        "sync",
        "--quiet",
        "--frozen",
        "--no-install-project",
        "--project",
        folder,
      ],
      env,
    );
    run(
      course,
      ["pip", "install", "--quiet", "--python", interpreter(staging), GRADER],
      env,
    );
    writeFileSync(join(staging, ".ready"), "");
    renameSync(staging, target);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

/** Remove the course's other environments: a new lock or grader leaves the old one unused. */
function prune(slug: string, keep: string): void {
  const root = join(dir("cache"), "runtimes");
  for (const name of readdirSync(root)) {
    if (name.startsWith(`${slug}-`) && !name.includes(".") && name !== keep) {
      rmSync(join(root, name), { recursive: true, force: true });
    }
  }
}

/** The Python of course's environment, built first when it is not there yet. */
export function python(course: Course): string {
  const folder = project(course);
  if (!folder)
    throw new Fail(say(course.lang, "no_python", { slug: course.slug }));
  const name = `${course.slug}-${digest(folder)}`;
  const target = join(dir("cache"), "runtimes", name);
  if (!existsSync(join(target, ".ready"))) {
    mkdirSync(join(dir("cache"), "runtimes"), { recursive: true });
    build(course, folder, target);
    prune(course.slug, name);
  }
  return interpreter(target);
}
