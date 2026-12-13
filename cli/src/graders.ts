// One grader per course language. Every grader gives the same Result; docs/exercises.md defines
// the exercise folder each one reads.

import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, join } from "node:path";
import type { Language } from "@learn/course/types";
import { exerciseDir, type Course } from "./course";
import { Fail } from "./fail";
import { report } from "./junit";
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
  /** Creates the learner's directory; returns what its setup printed. */
  create: (course: Course, name: string, target: string) => Promise<string>;
  grade: (course: Course, name: string, target: string) => Promise<Result>;
};

const TIMEOUT = 60_000;

const NOT_FOR_LEARNER = new Set([
  "readme.md",
  "hints.md",
  ".meta",
  "__pycache__",
]);

function forLearner(path: string): boolean {
  const name = basename(path);
  return !NOT_FOR_LEARNER.has(name) && !name.endsWith("_test.py");
}

function environment(extra: Record<string, string>): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  return { ...env, ...extra };
}

const pythonGrader: Grader = {
  create(course, name, target) {
    cpSync(exerciseDir(course, name), target, {
      recursive: true,
      filter: forLearner,
    });
    return Promise.resolve("");
  },
  async grade(course, name, target) {
    const folder = exerciseDir(course, name);
    const scratch = mkdtempSync(join(tmpdir(), "rising-"));
    const xml = join(scratch, "report.xml");
    try {
      const args = [
        "-m",
        "pytest",
        join(folder, `${name.replaceAll("-", "_")}_test.py`),
        "-p",
        "no:cacheprovider",
        "-p",
        "no:terminal",
        "-s",
        "--import-mode=importlib",
        `--rootdir=${folder}`,
        `--junitxml=${xml}`,
      ];
      const env = environment({
        PYTHONPATH: [target, join(course.folder, "support")].join(delimiter),
        PYTHONDONTWRITEBYTECODE: "1",
        MPLBACKEND: "Agg",
      });
      const done = await run(await python(course), args, {
        cwd: target,
        env,
        timeout: TIMEOUT,
      });
      if (done.timedOut) throw new Fail(say("grader_slow"));
      let xmlText: string;
      try {
        xmlText = readFileSync(xml, "utf8");
      } catch {
        const why = (done.error ?? done.stderr).trim();
        throw new Fail(say("grader_failed", { why }));
      }
      const { tests, error } = report(xmlText);
      return {
        passed: done.code === 0 && tests.length > 0,
        tests,
        stdout: done.stdout,
        error,
      };
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  },
};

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

const shellGrader: Grader = {
  async create(course, name, target) {
    mkdirSync(dirname(target), { recursive: true });
    const done = await bash(course, name, "setup.sh", dirname(target), [
      target,
    ]);
    if (done.code !== 0) {
      const why = (done.error ?? done.stderr).trim();
      throw new Fail(`${say("failed", { name })}\n${why}`);
    }
    return done.stdout;
  },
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
};

const graders: Record<Language, Grader> = {
  python: pythonGrader,
  shell: shellGrader,
};

export function graderFor(course: Course): Grader {
  return graders[course.language];
}

/** What the work printed, then each test and its message, then the verdict, one line each. */
export function summary(result: Result): string[] {
  const lines: string[] = [];
  const printed = result.stdout.replace(/\n+$/, "");
  if (printed) lines.push(...printed.split("\n"), "");
  for (const test of result.tests) {
    lines.push(`${test.passed ? "✓" : "✗"} ${test.name}`);
    if (!test.passed && test.message) lines.push(`    ${test.message}`);
  }
  if (result.error) lines.push(`✗ ${result.error}`);
  lines.push(say(result.passed ? "passed" : "failing"));
  return lines;
}
