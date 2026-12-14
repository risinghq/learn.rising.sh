import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import { run } from "../run";
import { needBash } from "../tools";
import type { Language } from ".";
import { parse } from "./tap";

function bash(
  course: Course,
  name: string,
  script: string,
  cwd: string,
  args: string[],
) {
  needBash();
  return run("bash", [join(exerciseDir(course, name), script), ...args], {
    cwd,
  });
}

async function create(
  course: Course,
  name: string,
  target: string,
): Promise<string> {
  mkdirSync(dirname(target), { recursive: true });
  const done = await bash(course, name, "setup.sh", dirname(target), [target]);
  if (done.code !== 0) {
    const why = (done.error ?? done.stderr).trim();
    throw new Fail(`Could not create ${name}.\n${why}`);
  }
  return done.stdout;
}

export const shell: Language = {
  create,
  async grade(course, name, target) {
    const done = await bash(course, name, "test.sh", target, []);
    const { tests, stdout, error } = parse(done.stdout);
    return {
      passed: done.code === 0,
      tests,
      stdout: stdout + done.stderr,
      error: done.error ?? error,
    };
  },
  program: null,
};
