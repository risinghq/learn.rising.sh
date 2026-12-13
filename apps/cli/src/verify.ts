import {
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
import { languageOf, type Language, type Verdict } from "./languages";
import type { Result } from "./result";

type Check = Verdict & { course: string; subject: string };
type Job = () => Promise<Check>;

const JOBS = availableParallelism();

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

function attempts(language: Language, course: Course, name: string): Job[] {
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
    ...language.checks.map((check) => () => check(course, name)),
  ];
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
): Promise<Check> {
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

/** Grades every exercise's starter, solution and mutants, and runs every lesson's code. */
export async function verify(folder: string): Promise<Check[]> {
  const course = load(folder);
  const language = languageOf(course);
  Object.assign(process.env, language.isolation);
  await language.prepare(course);
  const lessons = language.lessons;
  const lessonFiles = readdirSync(join(course.folder, "lessons"))
    .filter((file) => file.endsWith(".md"))
    .map((file) => join(course.folder, "lessons", file));
  const jobs: Job[] = [
    ...course.exercises.flatMap((exercise) =>
      attempts(language, course, exercise.name),
    ),
    ...(lessons
      ? lessonFiles.map((file) => () => lesson(lessons, course, file))
      : []),
  ];
  return pool(jobs, (job) => job());
}

function describe(check: Check): string {
  const mark = check.good ? "ok  " : "BAD ";
  const head = `${mark} ${check.course}/${check.subject}`.padEnd(48);
  const detail = check.good ? check.detail.split("\n")[0] : check.detail;
  return `${head} ${check.label.padEnd(20)} ${detail}`;
}

if (import.meta.main) {
  let bad = 0;
  for (const folder of process.argv.slice(2)) {
    for (const check of await verify(folder)) {
      if (!check.good) bad++;
      console.log(describe(check));
    }
  }
  if (bad) console.log(`${bad} BAD`);
  process.exit(bad ? 1 : 0);
}
