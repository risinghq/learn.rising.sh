import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { compilePack } from "@learn/course/compile";
import { Syllabus, type Checking } from "@learn/course/syllabus";
import { TOOLCHAINS } from "@learn/course/types";
import { exerciseDir, type Course } from "./course";
import { dir } from "./dirs";
import { languageOf, type Language, type Verdict } from "./languages";
import type { Result } from "./result";
import { run } from "./run";
import { grader, inputs, key, Ledger } from "./verified";

type Outcome = Verdict & { course: string; subject: string };
type Check = Outcome & { seconds: number };
type Job = () => Promise<Outcome>;

const JOBS = availableParallelism();

function load(folder: string): Course {
  return { ...compilePack(folder, "source"), folder: resolve(folder) };
}

function checkingOf(folder: string): Checking {
  return new Syllabus(folder).manifest.verify ?? {};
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
  language: Language,
  course: Course,
  name: string,
  label: string,
  file: string | null,
  expectPass: boolean,
): Promise<Verdict> {
  const scratch = mkdtempSync(join(tmpdir(), "rising-verify-"));
  const target = join(scratch, name);
  try {
    await language.create(course, name, target);
    if (file) await language.apply(course, name, file, target);
    const result = await language.grade(course, name, target);
    const good = result.passed === expectPass && result.tests.length > 0;
    return { label, good, detail: tally(result) };
  } catch (error) {
    return { label, good: false, detail: (error as Error).message };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/** Two setups of an exercise agree on the fingerprint, so its tests may name what setup
 * made, such as a commit by its hash. */
async function reproducible(
  language: Language,
  course: Course,
  name: string,
  [program, ...args]: string[],
): Promise<Verdict> {
  const scratch = mkdtempSync(join(tmpdir(), "rising-verify-"));
  const label = "reproducible";
  try {
    const prints: string[] = [];
    for (const copy of ["a", "b"]) {
      const target = join(scratch, copy, name);
      await language.create(course, name, target);
      const done = await run(program!, args, { cwd: target });
      prints.push(`${done.code} ${done.stdout.trim()}`);
    }
    return { label, good: prints[0] === prints[1], detail: prints.join("\n") };
  } catch (error) {
    return { label, good: false, detail: (error as Error).message };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function attempts(
  language: Language,
  course: Course,
  name: string,
  fingerprint: string[] | undefined,
): Job[] {
  const meta = join(exerciseDir(course, name), ".meta");
  const mutantDir = join(meta, "mutants");
  const mutants = existsSync(mutantDir)
    ? readdirSync(mutantDir)
        .filter((file) => file.endsWith(language.extension))
        .toSorted()
    : [];
  const verdicts: (() => Promise<Verdict>)[] = [
    () => attempt(language, course, name, "starter", null, false),
    () =>
      attempt(
        language,
        course,
        name,
        "solution",
        join(meta, `solution${language.extension}`),
        true,
      ),
    ...mutants.map(
      (file) => () =>
        attempt(
          language,
          course,
          name,
          `mutant ${file}`,
          join(mutantDir, file),
          false,
        ),
    ),
  ];
  if (fingerprint)
    verdicts.push(() => reproducible(language, course, name, fingerprint));
  if (mutants.length === 0) {
    verdicts.push(async () => ({
      label: "mutants",
      good: false,
      detail: `no ${language.extension} file in .meta/mutants`,
    }));
  }
  return verdicts.map((verdict) => async () => ({
    course: course.slug,
    subject: name,
    ...(await verdict()),
  }));
}

const FENCE = /^```([^\n]*)\n([\s\S]*?)^```$/gm;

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

function withoutTrailingSpace(text: string): string {
  return text
    .trimEnd()
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");
}

async function lesson(
  lessons: NonNullable<Language["lessons"]>,
  course: Course,
  file: string,
): Promise<Outcome> {
  const check = {
    course: course.slug,
    subject: basename(file),
    label: "outputs",
  };
  const source = readFileSync(file, "utf8");
  const all = blocks(source);
  const runnable = all.filter((block) => block.info === lessons.fence);
  if (runnable.length === 0)
    return { ...check, good: true, detail: `no ${lessons.fence}` };
  const scratch = mkdtempSync(join(tmpdir(), "rising-lesson-"));
  try {
    const printed = await lessons.run(
      course,
      runnable.map((block) => block.code),
      scratch,
    );
    if (printed.failed) {
      const failed = runnable[printed.outputs.length - 1] ?? runnable.at(-1)!;
      return {
        ...check,
        good: false,
        detail: `line ${failed.line}\n${printed.stderr}`,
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
      const output = printed.outputs[at] ?? "";
      if (withoutTrailingSpace(output) !== withoutTrailingSpace(after.code)) {
        wrong.push(
          `line ${block.line} prints\n${output}but the lesson shows\n${after.code}`,
        );
      }
    });
    return { ...check, good: wrong.length === 0, detail: wrong.join("\n") };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/** An exercise or a lesson: its checks and the key of everything they read. */
type Unit = { key: string; jobs: Job[] };

/** The first line `--version` prints for each program. */
async function versions(programs: string[]): Promise<string> {
  const done = await Promise.all(
    programs.map((program) => run(program, ["--version"])),
  );
  return done.map(({ stdout }) => stdout.split("\n")[0]).join("\n");
}

async function units(
  course: Course,
  language: Language,
  checking: Checking,
): Promise<Unit[]> {
  const programs = [
    ...TOOLCHAINS[course.language].programs,
    ...Object.keys(course.requires),
  ];
  const shared = [
    grader(),
    await versions(programs),
    JSON.stringify(checking),
    inputs(course.folder, ["runtime", "support"]),
    course.slug,
    course.language,
    process.platform,
    process.arch,
  ];
  const unit = (part: string, jobs: Job[]): Unit => ({
    key: key(...shared, inputs(course.folder, [part])),
    jobs,
  });
  const exercises = course.exercises.map(({ name }) =>
    unit(
      `exercises/${name}`,
      attempts(language, course, name, checking.fingerprint),
    ),
  );
  const runLesson = language.lessons;
  if (!runLesson) return exercises;
  const lessons = readdirSync(join(course.folder, "lessons"))
    .filter((file) => file.endsWith(".md"))
    .map((file) =>
      unit(`lessons/${file}`, [
        () => lesson(runLesson, course, join(course.folder, "lessons", file)),
      ]),
    );
  return [...exercises, ...lessons];
}

export type Verification = { checks: Check[]; unchanged: number };

/** Shard `index` of `count` takes every count-th unit of the course, so shards that
 * read different ledgers still cover every unit. */
export type Shard = { index: number; count: number };

type Options = { again: boolean; shard: Shard };

/** Grades every exercise's starter, solution and mutants, and runs every lesson's code.
 * A unit the ledger holds passed with the same inputs and is skipped unless `again`. */
export async function verify(
  folder: string,
  ledger: Ledger,
  { again, shard }: Options,
): Promise<Verification> {
  const course = load(folder);
  const language = languageOf(course);
  const checking = checkingOf(folder);
  const all = await units(course, language, checking);
  const left = again ? all : all.filter((unit) => !ledger.has(unit.key));
  const mine = new Set(all.filter((_, at) => at % shard.count === shard.index));
  const todo = left.filter((unit) => mine.has(unit));
  if (todo.length > 0) {
    Object.assign(process.env, language.isolation, checking.environment);
    await language.prepare(course);
  }
  const work = todo.flatMap((unit) => unit.jobs.map((job) => ({ unit, job })));
  const checks = await pool(work, ({ job }) => timed(job));
  for (const unit of todo) {
    const own = checks.filter((_, at) => work[at]!.unit === unit);
    if (own.every((check) => check.good)) ledger.record(unit.key);
  }
  return { checks, unchanged: all.length - left.length };
}

/** How many exercises and lessons of the course lack a passing entry in the ledger. */
export async function pending(folder: string, ledger: Ledger): Promise<number> {
  const course = load(folder);
  const all = await units(course, languageOf(course), checkingOf(folder));
  return all.filter((unit) => !ledger.has(unit.key)).length;
}

async function timed(job: Job): Promise<Check> {
  const start = performance.now();
  const check = await job();
  return { ...check, seconds: (performance.now() - start) / 1000 };
}

function describe(check: Check): string {
  const mark = check.good ? "ok  " : "BAD ";
  const time = `${check.seconds.toFixed(1)}s`.padStart(6);
  const head = `${check.course}/${check.subject}`.padEnd(44);
  const detail = check.good ? check.detail.split("\n")[0] : check.detail;
  return `${mark} ${time} ${head} ${check.label.padEnd(20)} ${detail}`;
}

function shardOf(text: string): Shard {
  const [index, count] = text.split("/").map(Number);
  if (
    !Number.isInteger(index) ||
    !Number.isInteger(count) ||
    index! < 1 ||
    index! > count!
  ) {
    throw new Error(`--shard takes I/N with 1 <= I <= N, not ${text}`);
  }
  return { index: index! - 1, count: count! };
}

async function main(args: string[]): Promise<number> {
  const { values, positionals: folders } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      all: { type: "boolean", default: false },
      pending: { type: "boolean", default: false },
      ledger: { type: "string", default: join(dir("cache"), "verified") },
      shard: { type: "string", default: "1/1" },
    },
  });
  const ledger = new Ledger(resolve(values.ledger));
  if (values.pending) {
    for (const folder of folders) {
      const count = await pending(folder, ledger);
      if (count > 0) console.log(`${load(folder).slug} ${count}`);
    }
    return 0;
  }
  const options = { again: values.all, shard: shardOf(values.shard) };
  let bad = 0;
  for (const folder of folders) {
    const { checks, unchanged } = await verify(folder, ledger, options);
    for (const check of checks) {
      if (!check.good) bad++;
      console.log(describe(check));
    }
    if (unchanged > 0) {
      console.log(
        `${basename(resolve(folder))}: ${unchanged} exercises and lessons passed before with the same inputs`,
      );
    }
  }
  if (bad) console.log(`${bad} BAD`);
  return bad ? 1 : 0;
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
