import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { install } from "@learn/course/build";
import { fences, type Fence } from "@learn/course/markdown";
import { Syllabus, type Checking } from "@learn/course/syllabus";
import { LANGUAGES } from "@learn/course/languages";
import type { Pack } from "@learn/course/types";
import { authoringOf, MARK, type Authoring } from "./authoring";
import { grader, inputs, key, Ledger } from "./ledger";
import {
  inherited,
  Rising,
  spawn,
  toolPath,
  type Environment,
  type Result,
} from "./rising";

type Verdict = { label: string; good: boolean; detail: string };
type Outcome = Verdict & { course: string; subject: string };
export type Check = Outcome & { seconds: number };
type Job = () => Promise<Outcome>;

const JOBS = availableParallelism();
const LESSON_TIMEOUT = 600_000;

/** One course as the verifier sees it: its source, its installed pack and the
 * binary that grades it, with the environment every run gets. */
type Bench = {
  folder: string;
  pack: Pack;
  authoring: Authoring;
  checking: Checking;
  rising: Rising;
  /** A fresh directory under the verifier's scratch. */
  scratch: () => string;
};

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
  const failures = result.tests
    .filter((test) => !test.passed)
    .map(
      (test) => `\n    ${[test.name, test.message].filter(Boolean).join(": ")}`,
    );
  return `${passed}/${result.tests.length} passed${result.error ? `, ${result.error}` : ""}${failures.join("")}`;
}

async function verdict(label: string, work: () => Promise<Verdict>) {
  try {
    return await work();
  } catch (error) {
    return { label, good: false, detail: (error as Error).message };
  }
}

function attempt(
  bench: Bench,
  name: string,
  label: string,
  file: string | null,
  expectPass: boolean,
): Promise<Verdict> {
  return verdict(label, async () => {
    const home = bench.scratch();
    const env = bench.rising.env(home);
    const target = await bench.rising.pull(bench.pack.slug, name, home, env);
    if (file) await bench.authoring.apply(file, name, target, env);
    const result = await bench.rising.test(target, env);
    const good = result.passed === expectPass && result.tests.length > 0;
    return { label, good, detail: tally(result) };
  });
}

async function fingerprintOf(
  bench: Bench,
  name: string,
  fingerprint: string[],
): Promise<string> {
  const home = bench.scratch();
  const env = bench.rising.env(home);
  const target = await bench.rising.pull(bench.pack.slug, name, home, env);
  const done = await spawn(fingerprint, { cwd: target, env });
  return `${done.code} ${done.stdout.trim()}`;
}

/** Two setups of an exercise agree on the fingerprint, so its tests may name what setup
 * made, such as a commit by its hash. */
function reproducible(
  bench: Bench,
  name: string,
  fingerprint: string[],
): Promise<Verdict> {
  const label = "reproducible";
  return verdict(label, async () => {
    const prints = [
      await fingerprintOf(bench, name, fingerprint),
      await fingerprintOf(bench, name, fingerprint),
    ];
    return { label, good: prints[0] === prints[1], detail: prints.join("\n") };
  });
}

function attempts(bench: Bench, name: string): Job[] {
  const { extension } = LANGUAGES[bench.pack.language];
  const meta = join(bench.folder, "exercises", name, ".meta");
  const mutantDir = join(meta, "mutants");
  const mutants = existsSync(mutantDir)
    ? readdirSync(mutantDir)
        .filter((file) => file.endsWith(extension))
        .toSorted()
    : [];
  const verdicts: (() => Promise<Verdict>)[] = [
    () => attempt(bench, name, "starter", null, false),
    () =>
      attempt(
        bench,
        name,
        "solution",
        join(meta, `solution${extension}`),
        true,
      ),
    ...mutants.map(
      (file) => () =>
        attempt(bench, name, `mutant ${file}`, join(mutantDir, file), false),
    ),
  ];
  const { fingerprint } = bench.checking;
  if (fingerprint) verdicts.push(() => reproducible(bench, name, fingerprint));
  if (mutants.length === 0) {
    verdicts.push(async () => ({
      label: "mutants",
      good: false,
      detail: `no ${extension} file in .meta/mutants`,
    }));
  }
  return verdicts.map((judge) => async () => ({
    course: bench.pack.slug,
    subject: name,
    ...(await judge()),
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
  bench: Bench,
  lessons: NonNullable<Authoring["lessons"]>,
  file: string,
): Promise<Outcome> {
  const check = {
    course: bench.pack.slug,
    subject: basename(file),
    label: "outputs",
  };
  const playground = `${lessons.fence} playground`;
  const runnable = fences(readFileSync(file, "utf8")).filter(
    (block) => block.info === lessons.fence || block.info === playground,
  );
  if (runnable.length === 0)
    return { ...check, good: true, detail: `no ${lessons.fence}` };
  const faults = await runInOrder(bench, lessons, runnable);
  // A browser playground runs its block with nothing before it.
  for (const alone of runnable.filter((block) => block.info === playground))
    faults.push(...(await runInOrder(bench, lessons, [alone])));
  return { ...check, good: faults.length === 0, detail: faults.join("\n") };
}

/** Runs the blocks as one program, and returns how it failed or each output that differs
 * from the one its block shows. */
async function runInOrder(
  bench: Bench,
  lessons: NonNullable<Authoring["lessons"]>,
  blocks: Fence[],
): Promise<string[]> {
  const home = bench.scratch();
  const done = await bench.rising.run(
    bench.pack.slug,
    lessons.args(blocks.map((block) => block.code)),
    home,
    bench.rising.env(home),
    LESSON_TIMEOUT,
  );
  const outputs = done.stdout.split(`${MARK}\n`);
  if (done.code !== 0) {
    const failed = blocks[outputs.length - 1] ?? blocks.at(-1)!;
    const alone = blocks.length === 1 ? " on its own" : "";
    return [`line ${failed.line} fails${alone}\n${done.stderr}`];
  }
  return blocks.flatMap((block, at) => {
    const output = outputs[at] ?? "";
    return block.shows === undefined ||
      withoutTrailingSpace(output) === withoutTrailingSpace(block.shows)
      ? []
      : [
          `line ${block.line} prints\n${output}but the lesson shows\n${block.shows}`,
        ];
  });
}

/** An exercise or a lesson: its checks and the key of everything they read. */
type Unit = { key: string; jobs: Job[] };

/** The first line `--version` prints for each program. */
async function versions(programs: string[], env: Environment): Promise<string> {
  const done = await Promise.all(
    programs.map((program) => spawn([program, "--version"], { env })),
  );
  return done.map(({ stdout }) => stdout.split("\n")[0]).join("\n");
}

async function units(bench: Bench, binary: string): Promise<Unit[]> {
  const { folder, pack, authoring, checking } = bench;
  const { pinned, system } = LANGUAGES[pack.language];
  const programs = [...pinned, ...system, ...Object.keys(pack.requires)];
  const shared = [
    grader(binary),
    await versions(programs, bench.rising.env(bench.scratch())),
    JSON.stringify(checking),
    inputs(folder, ["runtime", "support"]),
    pack.slug,
    pack.language,
    process.platform,
    process.arch,
  ];
  const unit = (part: string, jobs: Job[]): Unit => ({
    key: key(...shared, inputs(folder, [part])),
    jobs,
  });
  const exercises = pack.exercises.map(({ name }) =>
    unit(`exercises/${name}`, attempts(bench, name)),
  );
  const { lessons } = authoring;
  if (!lessons) return exercises;
  const pages = readdirSync(join(folder, "lessons"))
    .filter((file) => file.endsWith(".md"))
    .toSorted()
    .map((file) =>
      unit(`lessons/${file}`, [
        () => lesson(bench, lessons, join(folder, "lessons", file)),
      ]),
    );
  return [...exercises, ...pages];
}

export type Verification = { checks: Check[]; unchanged: number };

/** Shard `index` of `count` takes every count-th unit of the course, so shards that
 * read different ledgers still cover every unit. Units come in a fixed order: runners
 * list a directory in different orders. */
export type Shard = { index: number; count: number };

export type Pending = { pack: Pack; checking: Checking; count: number };

async function timed(job: Job): Promise<Check> {
  const start = performance.now();
  const check = await job();
  return { ...check, seconds: (performance.now() - start) / 1000 };
}

/** Grades courses with one `rising` binary, in a scratch directory it removes. */
export class Verifier {
  private readonly root = mkdtempSync(join(tmpdir(), "rising-verify-"));
  private readonly store = join(this.root, "courses");
  private made = 0;

  constructor(
    private readonly binary: string,
    private readonly ledger: Ledger,
  ) {}

  close(): void {
    rmSync(this.root, { recursive: true, force: true });
  }

  /** Grades every exercise's starter, solution and mutants, and runs every lesson's
   * code. A unit the ledger holds passed with the same inputs and is skipped unless
   * `again`. */
  async verify(
    folder: string,
    { again, shard }: { again: boolean; shard: Shard },
  ): Promise<Verification> {
    const bench = await this.bench(folder);
    const all = await units(bench, this.binary);
    const left = again ? all : all.filter((unit) => !this.ledger.has(unit.key));
    const mine = new Set(
      all.filter((_, at) => at % shard.count === shard.index),
    );
    const todo = left.filter((unit) => mine.has(unit));
    if (todo.length > 0) await this.warm(bench);
    const work = todo.flatMap((unit) =>
      unit.jobs.map((job) => ({ unit, job })),
    );
    const checks = await pool(work, ({ job }) => timed(job));
    for (const unit of todo) {
      const own = checks.filter((_, at) => work[at]!.unit === unit);
      if (own.every((check) => check.good)) this.ledger.record(unit.key);
    }
    return { checks, unchanged: all.length - left.length };
  }

  /** How many exercises and lessons of the course lack a passing entry in the ledger. */
  async pending(folder: string): Promise<Pending> {
    const bench = await this.bench(folder);
    const all = await units(bench, this.binary);
    const count = all.filter((unit) => !this.ledger.has(unit.key)).length;
    return { pack: bench.pack, checking: bench.checking, count };
  }

  private async bench(folder: string): Promise<Bench> {
    const pack = install(folder, this.store);
    const authoring = authoringOf(pack.language);
    const checking = new Syllabus(folder).manifest.verify ?? {};
    const { grading, isolation, pinned } = LANGUAGES[pack.language];
    const base = {
      ...inherited(),
      PATH: await toolPath(pinned),
      ...grading,
      ...isolation,
      ...checking.environment,
    };
    return {
      folder: resolve(folder),
      pack,
      authoring,
      checking,
      rising: new Rising(this.binary, this.store, base),
      scratch: () => mkdtempSync(join(this.root, `${this.made++}-`)),
    };
  }

  private async warm(bench: Bench): Promise<void> {
    const { warmup } = bench.authoring;
    if (!warmup) return;
    const home = bench.scratch();
    const done = await bench.rising.run(
      bench.pack.slug,
      warmup,
      home,
      bench.rising.env(home),
    );
    if (done.code !== 0)
      throw new Error(
        `${bench.pack.slug}: could not ready the toolchain\n${done.stderr}`,
      );
  }
}
