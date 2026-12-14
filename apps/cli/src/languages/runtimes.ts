import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Course } from "../course";
import { dir } from "../dirs";
import { Fail } from "../fail";

function ready(folder: string): boolean {
  return existsSync(join(folder, ".ready"));
}

function prune(root: string, keep: string): void {
  for (const name of readdirSync(root)) {
    if (name !== keep && !name.includes(".")) {
      rmSync(join(root, name), { recursive: true, force: true });
    }
  }
}

/** The folder that holds a course's built runtime, one per runtime revision. `build`
 * fills a staging folder that is renamed into place only once it succeeds, so an
 * interrupted build is never mistaken for a ready one. A concurrent build that
 * finished first wins the rename, and this one's copy is dropped. */
export async function runtime(
  course: Course,
  build: (staging: string) => Promise<void>,
): Promise<string> {
  if (!course.runtime) throw new Fail(`${course.slug} has no runtime.`);
  const root = join(dir("cache"), "runtimes", course.slug);
  const target = join(root, course.runtime);
  if (ready(target)) return target;
  mkdirSync(root, { recursive: true });
  const staging = `${target}.${process.pid}`;
  rmSync(staging, { recursive: true, force: true });
  try {
    await build(staging);
    writeFileSync(join(staging, ".ready"), "");
    try {
      renameSync(staging, target);
    } catch (error) {
      if (!ready(target)) throw error;
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  prune(root, course.runtime);
  return target;
}
