// The programs a course runs on the learner's machine, found on PATH.

import { spawnSync } from "node:child_process";
import type { Course } from "./course";
import { Fail } from "./fail";
import { notice } from "./notice";

/** The `x.y` that `<tool> --version` prints, or undefined when the tool is not installed. */
function version(tool: string): string | undefined {
  const done = spawnSync(tool, ["--version"], { encoding: "utf8" });
  if (done.error || done.status !== 0) return undefined;
  const found = /(\d+)\.(\d+)/.exec(String(done.stdout));
  return found ? `${found[1]}.${found[2]}` : undefined;
}

function older(have: string, need: string): boolean {
  const [a, b] = have.split(".").map(Number);
  const [c, d] = need.split(".").map(Number);
  return a! < c! || (a === c && b! < d!);
}

/** Warn about each tool of course.toml's `[requires]` that is missing or too old. */
export function warnRequires(course: Course): void {
  for (const [tool, need] of Object.entries(course.requires)) {
    const have = version(tool);
    if (have === undefined)
      notice(
        `${tool} is not installed. The course needs ${tool} ${need} or later.`,
      );
    else if (older(have, need))
      notice(`Your ${tool} is ${have}. The course needs ${need} or later.`);
  }
}

export function needBash(): void {
  if (version("bash") === undefined)
    throw new Fail("bash is required. On Windows, use WSL.");
}

export function onPath(tool: string): boolean {
  return !spawnSync(tool, ["--version"], { encoding: "utf8" }).error;
}
