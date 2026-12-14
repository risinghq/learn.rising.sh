import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { LANGUAGES } from "@learn/course/languages";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import { notice } from "../notice";
import type { Test } from "../result";
import { environment, run } from "../run";
import { onPath } from "../tools";
import type { Language } from ".";
import { cases, type Problem } from "./junit";
import { runtime } from "./runtimes";

const TIMEOUT = 60_000;
const { source, grading } = LANGUAGES.react;
const MODULES = "node_modules";
const SETUP = "setup.js";
const BANNER = /^bun test v\S+ \(\w+\)\n+/;
const UNHANDLED = /# Unhandled error between tests\n-+\n([\s\S]*?)\n-+\n/g;

function testFile(name: string): string {
  return source(name).replace(/\.jsx$/, ".test.jsx");
}

function forLearner(path: string): boolean {
  const name = basename(path);
  return name !== MODULES && !name.endsWith(".test.jsx");
}

function needBun(): void {
  if (!onPath("bun")) {
    throw new Fail(
      "This course runs JavaScript through Bun, which is not installed. Install it, then try again:\n  curl -fsSL https://bun.sh/install | bash",
    );
  }
}

async function install(course: Course, staging: string): Promise<void> {
  needBun();
  notice(
    `Installing the packages the ${course.title} course uses. This takes a minute.`,
  );
  mkdirSync(staging, { recursive: true });
  for (const file of ["package.json", "bun.lock"]) {
    cpSync(join(course.folder, "runtime", file), join(staging, file));
  }
  const done = await run("bun", ["install", "--frozen-lockfile"], {
    cwd: staging,
    env: environment(),
  });
  if (done.code !== 0) {
    const why = (done.error ?? done.stderr).trim();
    throw new Fail(`Could not install the course's packages.\n${why}`);
  }
}

async function modules(course: Course): Promise<string> {
  const folder = await runtime(course, (staging) => install(course, staging));
  return join(folder, MODULES);
}

/** `bun test` ignores `NODE_PATH` and finds packages only in a `node_modules` above the
 * importing file, so a folder that runs tests, or that the learner edits, links the
 * course's installed packages in. A link to an older install is replaced; a real folder
 * is the learner's and stays. */
function link(folder: string, target: string): void {
  const path = join(folder, MODULES);
  let current: string | null = null;
  try {
    if (!lstatSync(path).isSymbolicLink()) return;
    current = readlinkSync(path);
  } catch {}
  if (current === target) return;
  if (current !== null) rmSync(path);
  symlinkSync(target, path, "dir");
}

function message({ type, message: text }: Problem): string {
  const expected = /^Expected: (.*)$/m.exec(text);
  const received = /^Received: (.*)$/m.exec(text);
  if (expected && received)
    return `expected ${expected[1]}, received ${received[1]}`;
  const first = text.split("\n", 1)[0]!;
  return type && type !== "AssertionError" ? `${type}: ${first}` : first;
}

function tests(xml: string): Test[] {
  return cases(xml).map(({ name, problem }) => ({
    name,
    passed: !problem,
    message: problem && message(problem),
  }));
}

/** What `bun test` printed for an error outside any test, such as a learner file that
 * does not parse, with the paths made relative to the exercise. */
function unhandled(stderr: string, folder: string): string | null {
  const blocks = [...stderr.matchAll(UNHANDLED)].map(([, block]) =>
    block!.replaceAll(`${folder}/`, "").trim(),
  );
  return blocks.length > 0 ? blocks.join("\n\n") : null;
}

export const react: Language = {
  async create(course, name, target) {
    cpSync(exerciseDir(course, name), target, {
      recursive: true,
      filter: forLearner,
    });
    link(target, await modules(course));
    return "";
  },
  async grade(course, name, target) {
    const installed = await modules(course);
    link(target, installed);
    const scratch = mkdtempSync(join(tmpdir(), "rising-"));
    const work = join(scratch, "work");
    const xml = join(scratch, "report.xml");
    try {
      cpSync(target, work, { recursive: true, filter: forLearner });
      cpSync(
        join(exerciseDir(course, name), testFile(name)),
        join(work, testFile(name)),
      );
      link(work, installed);
      const args = ["--no-install", "test"];
      const setup = join(course.folder, "support", SETUP);
      if (existsSync(setup)) {
        cpSync(setup, join(work, `.rising-${SETUP}`));
        args.push("--preload", `./.rising-${SETUP}`);
      }
      args.push(
        "--reporter=junit",
        `--reporter-outfile=${xml}`,
        `--timeout=${TIMEOUT / 4}`,
        `./${testFile(name)}`,
      );
      const done = await run("bun", args, {
        cwd: work,
        env: environment(grading),
        timeout: TIMEOUT,
      });
      if (done.timedOut) throw new Fail("The checker did not finish in time.");
      const error = unhandled(done.stderr, work);
      const found = existsSync(xml) ? tests(readFileSync(xml, "utf8")) : [];
      if (found.length === 0 && error === null) {
        const why = (done.error ?? done.stderr).trim();
        throw new Fail(`The checker failed:\n${why}`);
      }
      return {
        passed: done.code === 0 && found.length > 0 && error === null,
        tests: found,
        stdout: done.stdout.replace(BANNER, ""),
        error,
      };
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  },
  async program(course) {
    return {
      command: "bun",
      flags: ["--no-install"],
      env: { NODE_PATH: await modules(course) },
    };
  },
};
