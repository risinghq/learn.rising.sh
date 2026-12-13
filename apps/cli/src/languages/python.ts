import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, delimiter, join } from "node:path";
import { LANGUAGES } from "@learn/course/languages";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import { report } from "./junit";
import { environment, run } from "../run";
import type { Language } from ".";
import { interpreter } from "./uv";

const TIMEOUT = 60_000;
const { source, generated, grading } = LANGUAGES.python;

function forLearner(path: string): boolean {
  const name = basename(path);
  return !generated.includes(name) && !name.endsWith("_test.py");
}

function testFile(name: string): string {
  return source(name).replace(/\.py$/, "_test.py");
}

function searchPath(course: Course, ...first: string[]): string {
  return [...first, join(course.folder, "support")].join(delimiter);
}

export const python: Language = {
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
        join(folder, testFile(name)),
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
        ...grading,
        PYTHONPATH: searchPath(course, target),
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
  async program(course) {
    return {
      command: await interpreter(course),
      env: { PYTHONPATH: searchPath(course) },
    };
  },
};
