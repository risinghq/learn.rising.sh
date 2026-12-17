import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { Course } from "../course";
import { dir } from "../dirs";
import { Fail } from "../fail";

/** Long enough that a command still running on an older revision keeps it. */
const UNUSED_MS = 60 * 60 * 1000;

function ready(folder: string): boolean {
  return existsSync(join(folder, ".ready"));
}

function lastUsed(folder: string): number {
  try {
    return statSync(join(folder, ".ready")).mtimeMs;
  } catch {
    return 0;
  }
}

function touch(folder: string): void {
  const now = Date.now() / 1000;
  utimesSync(join(folder, ".ready"), now, now);
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** A staging folder is named `REVISION.PID`; it is left only while that process runs. */
function stale(root: string, name: string): boolean {
  const [, pid] = name.split(".");
  if (pid !== undefined) return !alive(Number(pid));
  return Date.now() - lastUsed(join(root, name)) > UNUSED_MS;
}

function prune(root: string, keep: string): void {
  for (const name of readdirSync(root)) {
    if (name !== keep && stale(root, name)) {
      rmSync(join(root, name), { recursive: true, force: true });
    }
  }
}

/** `build` fills a staging folder that is renamed into place only once it succeeds,
 * so an interrupted build is never mistaken for a ready one. A concurrent build that
 * finished first wins the rename, and this one's copy is dropped. */
async function install(
  target: string,
  build: (staging: string) => Promise<void>,
): Promise<void> {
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
}

/** The folder that holds a course's built runtime, one per runtime revision. */
export async function runtime(
  course: Course,
  build: (staging: string) => Promise<void>,
): Promise<string> {
  if (!course.runtime) throw new Fail(`${course.slug} has no runtime.`);
  const root = join(dir("cache"), "runtimes", course.slug);
  const target = join(root, course.runtime);
  if (ready(target)) {
    touch(target);
  } else {
    mkdirSync(root, { recursive: true });
    await install(target, build);
  }
  prune(root, course.runtime);
  return target;
}
