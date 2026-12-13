import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import type { Test } from "../result";
import { run } from "../run";
import { needBash } from "../tools";
import type { Language } from ".";

const TAP_TEST = /^(not )?ok\b(?: \d+)?(?: - )?(.*)$/;
const TAP_PLAN = /^1\.\.\d+$/;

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
    const tests: Test[] = [];
    let stdout = "";
    for (const line of done.stdout.split("\n")) {
      const item = TAP_TEST.exec(line);
      if (item) tests.push({ name: item[2]!, passed: !item[1], message: null });
      else if (!TAP_PLAN.test(line) && line) stdout += line + "\n";
    }
    stdout += done.stderr;
    return { passed: done.code === 0, tests, stdout, error: done.error };
  },
  program: null,
};
