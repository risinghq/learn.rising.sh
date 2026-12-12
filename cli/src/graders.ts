// One grader per kind of exercise, chosen by the check file its folder holds. A grader creates
// the learner's directory and grades it, and every grader gives the same Result, which
// docs/exercises.md defines. A new language adds a grader here.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { exerciseDir, type Course } from "./course";
import { Fail } from "./fail";
import { say } from "./messages";
import { python } from "./runtime";
import { needBash } from "./tools";

export type Test = { name: string; passed: boolean; message: string | null };

export type Result = {
  passed: boolean;
  tests: Test[];
  stdout: string;
  error: string | null;
};

export type Grader = {
  /** The file in the exercise folder that marks this kind. */
  check: string;
  create: (course: Course, name: string, target: string) => void;
  grade: (course: Course, name: string, target: string) => Result;
};

// qgcheck enforces TIMEOUT on the learner's code; GRACE bounds the grader around it.
const TIMEOUT = 30;
const GRACE = 60;

/** The file a learner edits: "1.1-leapfrog" has "leapfrog.py". */
function codeFile(name: string): string {
  return `${name.slice(name.indexOf("-") + 1)}.py`;
}

const pythonGrader: Grader = {
  check: "check.py",
  create(course, name, target) {
    mkdirSync(target, { recursive: true });
    copyFileSync(
      join(exerciseDir(course, name), "starter.py"),
      join(target, codeFile(name)),
    );
  },
  grade(course, name, target) {
    const code = join(target, codeFile(name));
    if (!existsSync(code))
      throw new Fail(say(course.lang, "no_file", { file: codeFile(name) }));
    const args = [
      "-m",
      "qgcheck",
      exerciseDir(course, name),
      code,
      "--timeout",
      String(TIMEOUT),
    ];
    const done = spawnSync(python(course), args, {
      encoding: "utf8",
      timeout: (TIMEOUT + GRACE) * 1000,
      maxBuffer: 64 * 1024 * 1024,
    });
    if (done.error && done.signal)
      throw new Fail(say(course.lang, "grader_slow"));
    try {
      return JSON.parse(String(done.stdout)) as Result;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      const why = String(done.stderr).trim();
      throw new Fail(say(course.lang, "grader_failed", { why }));
    }
  },
};

// What lib.sh's pass and fail print.
const ITEM = /^ {2}(ok|todo) {2,}(.*)$/;
const VERDICT = /^(Solved\.|\d+ items? left\.)$/;

function bash(
  course: Course,
  name: string,
  script: string,
  cwd: string,
  args: string[],
) {
  needBash(course);
  return spawnSync("bash", [join(exerciseDir(course, name), script), ...args], {
    cwd,
    encoding: "utf8",
    // check.sh's stdout is parsed; stderr goes to the learner.
    stdio: ["inherit", "pipe", "inherit"],
    maxBuffer: 64 * 1024 * 1024,
  });
}

const shellGrader: Grader = {
  check: "check.sh",
  create(course, name, target) {
    mkdirSync(dirname(target), { recursive: true });
    const done = bash(course, name, "setup.sh", dirname(target), [target]);
    process.stdout.write(String(done.stdout));
    if (done.status !== 0) throw new Fail(say(course.lang, "failed", { name }));
  },
  grade(course, name, target) {
    const done = bash(course, name, "check.sh", target, []);
    const tests: Test[] = [];
    let stdout = "";
    for (const line of String(done.stdout).split("\n")) {
      const item = ITEM.exec(line);
      if (item)
        tests.push({ name: item[2]!, passed: item[1] === "ok", message: null });
      else if (!VERDICT.test(line)) stdout += line + "\n";
    }
    return { passed: done.status === 0, tests, stdout, error: null };
  },
};

const graders: Grader[] = [pythonGrader, shellGrader];

export function graderFor(course: Course, name: string): Grader {
  const folder = exerciseDir(course, name);
  const found = graders.find((grader) =>
    existsSync(join(folder, grader.check)),
  );
  if (!found) throw new Error(`${course.slug}/${name} has no check file`);
  return found;
}

/** Print what the work printed, then each check and its error, then the verdict. */
export function show(course: Course, result: Result): void {
  const printed = result.stdout.replace(/\n+$/, "");
  if (printed) console.log(printed + "\n");
  for (const test of result.tests) {
    console.log(`${test.passed ? "✓" : "✗"} ${test.name}`);
    if (!test.passed && test.message) console.log(`    ${test.message}`);
  }
  if (result.error) console.log(`✗ ${result.error}`);
  console.log(say(course.lang, result.passed ? "passed" : "failing"));
}
