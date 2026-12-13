import {
  copyFileSync,
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, delimiter, join } from "node:path";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import { report } from "./junit";
import { environment, run } from "../run";
import type { Language, Printed } from ".";
import { interpreter } from "./uv";

const TIMEOUT = 60_000;
const LESSON_TIMEOUT = 600_000;
const MARK = "\u001eend of block\u001e";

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

function module(name: string): string {
  return name.replaceAll("-", "_");
}

function searchPath(course: Course, ...first: string[]): string {
  return [...first, join(course.folder, "support")].join(delimiter);
}

async function runBlocks(
  course: Course,
  blocks: string[],
  cwd: string,
): Promise<Printed> {
  const program = blocks
    .map((code) => `${code}\nprint(${JSON.stringify(MARK)}, flush=True)\n`)
    .join("");
  const done = await run(await interpreter(course), ["-c", program], {
    cwd,
    env: environment({ PYTHONPATH: searchPath(course) }),
    timeout: LESSON_TIMEOUT,
  });
  return {
    outputs: done.stdout.split(`${MARK}\n`),
    failed: done.code !== 0,
    stderr: done.stderr,
  };
}

export const python: Language = {
  extension: ".py",
  tools: () => Promise.resolve(""),
  async prepare(course) {
    await interpreter(course);
  },
  create(course, name, target) {
    cpSync(exerciseDir(course, name), target, {
      recursive: true,
      filter: forLearner,
    });
    return Promise.resolve("");
  },
  apply(_course, name, file, target) {
    copyFileSync(file, join(target, `${module(name)}.py`));
    return Promise.resolve();
  },
  async grade(course, name, target) {
    const folder = exerciseDir(course, name);
    const scratch = mkdtempSync(join(tmpdir(), "rising-"));
    const xml = join(scratch, "report.xml");
    try {
      const args = [
        "-m",
        "pytest",
        join(folder, `${module(name)}_test.py`),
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
        PYTHONPATH: searchPath(course, target),
        PYTHONDONTWRITEBYTECODE: "1",
        MPLBACKEND: "Agg",
      });
      const done = await run(await interpreter(course), args, {
        cwd: target,
        env,
        timeout: TIMEOUT,
      });
      if (done.timedOut) throw new Fail("The checker did not finish in time.");
      let xmlText: string;
      try {
        xmlText = readFileSync(xml, "utf8");
      } catch {
        const why = (done.error ?? done.stderr).trim();
        throw new Fail(`The checker failed:\n${why}`);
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
  lessons: { fence: "python", run: runBlocks },
  checks: [],
  isolation: {
    OMP_NUM_THREADS: "1",
    OPENBLAS_NUM_THREADS: "1",
    MKL_NUM_THREADS: "1",
    MPLBACKEND: "Agg",
  },
  interpreter,
};
