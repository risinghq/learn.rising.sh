// The programs a course runs on the learner's machine, found on PATH.

import { spawnSync } from "node:child_process";
import type { Course } from "./course";
import { Fail } from "./fail";
import { say } from "./messages";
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
    if (have === undefined) notice(say(course.lang, "no_tool", { tool, need }));
    else if (older(have, need))
      notice(say(course.lang, "old_tool", { tool, have, need }));
  }
}

export function needBash(course: Course): void {
  if (version("bash") === undefined)
    throw new Fail(say(course.lang, "no_bash"));
}

export function onPath(tool: string): boolean {
  return !spawnSync(tool, ["--version"], { encoding: "utf8" }).error;
}
