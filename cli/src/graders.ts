// One grader per kind of exercise, chosen by the check file its folder holds. A grader creates
// the learner's directory and grades it, and every grader gives the same Result, which
// docs/exercises.md defines. A new language adds a grader here.

import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { exerciseDir, type Course } from "./course";
import { Fail } from "./fail";
import { say } from "./messages";
import { run } from "./run";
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
  /** Creates the learner's directory; returns what its setup printed. */
  create: (course: Course, name: string, target: string) => Promise<string>;
  grade: (course: Course, name: string, target: string) => Promise<Result>;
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
    return Promise.resolve("");
  },
  async grade(course, name, target) {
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
    const env: Record<string, string> = {};
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined) env[key] = value;
    }
    env.PYTHONPATH = join(course.folder, "graders");
    const done = await run(await python(course), args, {
      env,
      timeout: (TIMEOUT + GRACE) * 1000,
    });
    if (done.timedOut) throw new Fail(say(course.lang, "grader_slow"));
    try {
      return JSON.parse(done.stdout) as Result;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      const why = (done.error ?? done.stderr).trim();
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
  return run("bash", [join(exerciseDir(course, name), script), ...args], {
    cwd,
  });
}

const shellGrader: Grader = {
  check: "check.sh",
  async create(course, name, target) {
    mkdirSync(dirname(target), { recursive: true });
    const done = await bash(course, name, "setup.sh", dirname(target), [
      target,
    ]);
    if (done.code !== 0) {
      const why = (done.error ?? done.stderr).trim();
      throw new Fail(`${say(course.lang, "failed", { name })}\n${why}`);
    }
    return done.stdout;
  },
  async grade(course, name, target) {
    const done = await bash(course, name, "check.sh", target, []);
    const tests: Test[] = [];
    let stdout = "";
    for (const line of done.stdout.split("\n")) {
      const item = ITEM.exec(line);
      if (item)
        tests.push({ name: item[2]!, passed: item[1] === "ok", message: null });
      else if (!VERDICT.test(line)) stdout += line + "\n";
    }
    // What git said on stderr is part of the output the learner reads.
    stdout += done.stderr;
    return { passed: done.code === 0, tests, stdout, error: done.error };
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

/** What the work printed, then each check and its error, then the verdict, one line each. */
export function summary(course: Course, result: Result): string[] {
  const lines: string[] = [];
  const printed = result.stdout.replace(/\n+$/, "");
  if (printed) lines.push(...printed.split("\n"), "");
  for (const test of result.tests) {
    lines.push(`${test.passed ? "✓" : "✗"} ${test.name}`);
    if (!test.passed && test.message) lines.push(`    ${test.message}`);
  }
  if (result.error) lines.push(`✗ ${result.error}`);
  lines.push(say(course.lang, result.passed ? "passed" : "failing"));
  return lines;
}
