// usage: bun apps/cli/src/verify.ts COURSE_FOLDER...
//
// Checks each course against the contract in docs/exercises.md and docs/lessons.md, through the
// graders `rising` itself uses. Prints one line per check and exits 1 when any check is BAD.

import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { compile } from "@learn/course/compile";
import { exerciseDir, type Course } from "./course";
import { graderFor, type Result } from "./graders";
import { run } from "./run";
import { python } from "./runtime";

type Check = {
  course: string;
  subject: string;
  label: string;
  good: boolean;
  detail: string;
};

const JOBS = availableParallelism();
const ISOLATED = {
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_AUTHOR_NAME: "Tester",
  GIT_AUTHOR_EMAIL: "tester@example.org",
  GIT_COMMITTER_NAME: "Tester",
  GIT_COMMITTER_EMAIL: "tester@example.org",
  OMP_NUM_THREADS: "1",
  OPENBLAS_NUM_THREADS: "1",
  MKL_NUM_THREADS: "1",
  MPLBACKEND: "Agg",
};

const untouched = () => Promise.resolve();

function load(folder: string): Course {
  return { ...compile(folder, "source"), folder: resolve(folder) };
}

async function pool<T, R>(
  items: T[],
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  async function lane(): Promise<void> {
    while (next < items.length) {
      const at = next++;
      results[at] = await work(items[at]!);
    }
  }
  await Promise.all(Array.from({ length: Math.min(JOBS, items.length) }, lane));
  return results;
}

function tally(result: Result): string {
  const passed = result.tests.filter((test) => test.passed).length;
  return `${passed}/${result.tests.length} passed${result.error ? `, ${result.error}` : ""}`;
}

async function attempt(
  course: Course,
  name: string,
  label: string,
  apply: (target: string) => Promise<void>,
  expectPass: boolean,
): Promise<Check> {
  const scratch = mkdtempSync(join(tmpdir(), "rising-verify-"));
  const target = join(scratch, name);
  const check = { course: course.slug, subject: name, label };
  try {
    const grader = graderFor(course);
    await grader.create(course, name, target);
    await apply(target);
    const result = await grader.grade(course, name, target);
    const good = result.passed === expectPass && result.tests.length > 0;
    return { ...check, good, detail: tally(result) };
  } catch (error) {
    return { ...check, good: false, detail: (error as Error).message };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

type Job = () => Promise<Check>;

function pythonAttempts(course: Course, name: string): Job[] {
  const meta = join(exerciseDir(course, name), ".meta");
  const module = `${name.replaceAll("-", "_")}.py`;
  const replace = (file: string) => (target: string) => {
    copyFileSync(file, join(target, module));
    return Promise.resolve();
  };
  const mutants = existsSync(join(meta, "mutants"))
    ? readdirSync(join(meta, "mutants")).filter((file) => file.endsWith(".py"))
    : [];
  return [
    () => attempt(course, name, "starter", untouched, false),
    () =>
      attempt(
        course,
        name,
        "solution",
        replace(join(meta, "solution.py")),
        true,
      ),
    ...mutants.map(
      (file) => () =>
        attempt(
          course,
          name,
          `mutant ${file}`,
          replace(join(meta, "mutants", file)),
          false,
        ),
    ),
  ];
}

function shellAttempts(course: Course, name: string): Job[] {
  const solution = join(exerciseDir(course, name), ".meta", "solution.sh");
  const solve = async (target: string) => {
    const done = await run("bash", [solution], { cwd: target });
    if (done.code !== 0)
      throw new Error(`solution.sh failed: ${done.stderr.trim()}`);
  };
  return [
    () => attempt(course, name, "starter", untouched, false),
    () => attempt(course, name, "solution", solve, true),
    () => deterministic(course, name),
  ];
}

/** Two setups of a repository give the same commit, so checks may name commits by hash. */
async function deterministic(course: Course, name: string): Promise<Check> {
  const scratch = mkdtempSync(join(tmpdir(), "rising-verify-"));
  const check = { course: course.slug, subject: name, label: "same commit" };
  try {
    const heads: string[] = [];
    for (const copy of ["a", "b"]) {
      const target = join(scratch, copy, name);
      await graderFor(course).create(course, name, target);
      if (!existsSync(join(target, ".git")))
        return { ...check, good: true, detail: "no repository" };
      const done = await run("git", ["-C", target, "rev-parse", "HEAD"]);
      heads.push(done.stdout.trim());
    }
    return { ...check, good: heads[0] === heads[1], detail: heads.join(" ") };
  } catch (error) {
    return { ...check, good: false, detail: (error as Error).message };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

const FENCE = /^```([^\n]*)\n([\s\S]*?)^```$/gm;
const MARK = "\u001eend of block\u001e";

type Block = {
  info: string;
  code: string;
  line: number;
  start: number;
  end: number;
};

function blocks(source: string): Block[] {
  return [...source.matchAll(FENCE)].map((match) => ({
    info: match[1]!.trim(),
    code: match[2]!,
    line: source.slice(0, match.index).split("\n").length,
    start: match.index!,
    end: match.index! + match[0].length,
  }));
}

function lines(text: string): string {
  return text
    .trimEnd()
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");
}

/**
 * A lesson's `python` blocks run in order as one program. A `text` block right after one holds
 * exactly what it prints. `python no-run` blocks are shown and never run.
 */
async function lesson(course: Course, file: string): Promise<Check> {
  const check = {
    course: course.slug,
    subject: basename(file),
    label: "outputs",
  };
  const source = readFileSync(file, "utf8");
  const all = blocks(source);
  const runnable = all.filter((block) => block.info === "python");
  if (runnable.length === 0)
    return { ...check, good: true, detail: "no python" };
  const program = runnable
    .map(
      (block) => `${block.code}\nprint(${JSON.stringify(MARK)}, flush=True)\n`,
    )
    .join("");
  const scratch = mkdtempSync(join(tmpdir(), "rising-lesson-"));
  try {
    const done = await run(await python(course), ["-c", program], {
      cwd: scratch,
      env: { ...inherited(), PYTHONPATH: join(course.folder, "support") },
      timeout: 600_000,
    });
    const printed = done.stdout.split(`${MARK}\n`);
    if (done.code !== 0) {
      const failed = runnable[printed.length - 1] ?? runnable.at(-1)!;
      return {
        ...check,
        good: false,
        detail: `line ${failed.line}\n${done.stderr}`,
      };
    }
    const wrong: string[] = [];
    runnable.forEach((block, at) => {
      const after = all[all.indexOf(block) + 1];
      if (
        !after ||
        after.info !== "text" ||
        source.slice(block.end, after.start).trim()
      )
        return;
      if (lines(printed[at]!) !== lines(after.code)) {
        wrong.push(
          `line ${block.line} prints\n${printed[at]}but the lesson shows\n${after.code}`,
        );
      }
    });
    return { ...check, good: wrong.length === 0, detail: wrong.join("\n") };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function inherited(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  return env;
}

async function verify(course: Course): Promise<Check[]> {
  if (course.runtime) await python(course);
  const attempts =
    course.language === "python" ? pythonAttempts : shellAttempts;
  const lessons = readdirSync(join(course.folder, "lessons"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(course.folder, "lessons", file));
  const jobs: Job[] = [
    ...course.exercises.flatMap((exercise) => attempts(course, exercise.name)),
    ...(course.runtime
      ? lessons.map((file) => () => lesson(course, file))
      : []),
  ];
  return pool(jobs, (job) => job());
}

Object.assign(process.env, ISOLATED);
let bad = 0;
for (const folder of process.argv.slice(2)) {
  for (const check of await verify(load(folder))) {
    if (!check.good) bad++;
    const mark = check.good ? "ok  " : "BAD ";
    const head = `${mark} ${check.course}/${check.subject}`.padEnd(48);
    const detail = check.good ? check.detail.split("\n")[0] : check.detail;
    console.log(`${head} ${check.label.padEnd(20)} ${detail}`);
  }
}
if (bad) console.log(`${bad} BAD`);
process.exit(bad ? 1 : 0);
