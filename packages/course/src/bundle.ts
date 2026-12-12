// The files a learner gets from a course, their revision, and the archive that carries them.
//
// The archive holds the manifest, the locked runtime project, the exercises without their
// solutions, the lessons, the figures, the graders its exercises need and the compiled
// `course.json`. The same files give the same bytes, so an unchanged course keeps its revision and
// its cache entries.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { tar, type File } from "./tar";

export { mode, type File } from "./tar";

const PARTS = ["course.toml", "runtime", "exercises", "lessons", "figures"];

// A grader travels inside each course that uses it, so a revision pins the grader it was tested
// with and grading needs no download. `check` is the file that marks an exercise of its kind.
const GRADERS = [
  {
    check: "check.py",
    source: fileURLToPath(new URL("../../../qgcheck", import.meta.url)),
    into: "graders/qgcheck",
    keep: (name: string) => name.endsWith(".py"),
  },
];
// A solution, in any language, serves the course's own tests; __pycache__ and runtime/.venv come
// from running them.
const SKIP = new Set(["__pycache__", ".venv"]);
const skipped = (part: string) =>
  SKIP.has(part) || /^solution(\.|$)/.test(part);

export function members(folder: string): File[] {
  const found: File[] = [];
  const walk = (path: string) => {
    const name = relative(folder, path).split(sep);
    if (name.some(skipped)) return;
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path)) walk(join(path, entry));
    } else {
      found.push({ path: name.join("/"), body: readFileSync(path) });
    }
  };
  for (const part of PARTS) {
    if (existsSync(join(folder, part))) walk(join(folder, part));
  }
  found.push(...graders(folder));
  return found.toSorted((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
  );
}

function graders(folder: string): File[] {
  const exercises = join(folder, "exercises");
  const names = existsSync(exercises) ? readdirSync(exercises) : [];
  return GRADERS.filter((grader) =>
    names.some((name) => existsSync(join(exercises, name, grader.check))),
  ).flatMap((grader) =>
    readdirSync(grader.source)
      .filter(grader.keep)
      .map((name) => ({
        path: `${grader.into}/${name}`,
        body: readFileSync(join(grader.source, name)),
      })),
  );
}

/**
 * The first 12 hex digits of a hash over the course's locked runtime project, or null for a
 * course without one.
 */
export function environment(folder: string): string | null {
  const runtime = join(folder, "runtime");
  if (!existsSync(join(runtime, "uv.lock"))) return null;
  return revision(
    ["pyproject.toml", "uv.lock"].map((name) => ({
      path: name,
      body: readFileSync(join(runtime, name)),
    })),
  );
}

/** The first 12 hex digits of a hash over every file's path and bytes. */
export function revision(files: File[]): string {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(`${file.path}\0${file.body.length}\0`);
    hash.update(file.body);
  }
  return hash.digest("hex").slice(0, 12);
}

/** A gzipped ustar archive of the files, in their order. */
export function archive(files: File[]): Uint8Array {
  return gzipSync(tar(files), { level: 9 });
}
