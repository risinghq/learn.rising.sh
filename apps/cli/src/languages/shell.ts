import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { exerciseDir, type Course } from "../course";
import { Fail } from "../fail";
import type { Test } from "../result";
import { run } from "../run";
import { needBash } from "../tools";
import type { Language, Verdict } from ".";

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

async function create(
  course: Course,
  name: string,
  target: string,
): Promise<string> {
  mkdirSync(dirname(target), { recursive: true });
  const done = await bash(course, name, "setup.sh", dirname(target), [target]);
  if (done.code !== 0) {
    const why = (done.error ?? done.stderr).trim();
    throw new Fail(`Could not create ${name}.\n${why}`);
  }
  return done.stdout;
}

/** Two setups of a repository give the same commit, so checks may name commits by hash. */
async function sameCommit(course: Course, name: string): Promise<Verdict> {
  const scratch = mkdtempSync(join(tmpdir(), "rising-verify-"));
  const label = "same commit";
  try {
    const heads: string[] = [];
    for (const copy of ["a", "b"]) {
      const target = join(scratch, copy, name);
      await create(course, name, target);
      if (!existsSync(join(target, ".git")))
        return { label, good: true, detail: "no repository" };
      const done = await run("git", ["-C", target, "rev-parse", "HEAD"]);
      heads.push(done.stdout.trim());
    }
    return { label, good: heads[0] === heads[1], detail: heads.join(" ") };
  } catch (error) {
    return { label, good: false, detail: (error as Error).message };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

async function tools(): Promise<string> {
  const versions = await Promise.all(
    ["bash", "git"].map((program) => run(program, ["--version"])),
  );
  return versions.map((done) => done.stdout.split("\n")[0]).join("\n");
}

export const shell: Language = {
  extension: ".sh",
  tools,
  prepare() {
    needBash();
    return Promise.resolve();
  },
  create,
  async apply(_course, _name, file, target) {
    const done = await run("bash", [file], { cwd: target });
    if (done.code !== 0)
      throw new Error(`${basename(file)} failed: ${done.stderr.trim()}`);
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
  lessons: null,
  checks: [sameCommit],
  isolation: {
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "Tester",
    GIT_AUTHOR_EMAIL: "tester@example.org",
    GIT_COMMITTER_NAME: "Tester",
    GIT_COMMITTER_EMAIL: "tester@example.org",
  },
  interpreter: null,
};
