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

export type File = { path: string; body: Uint8Array };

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

const encoder = new TextEncoder();

function field(
  block: Uint8Array,
  offset: number,
  length: number,
  text: string,
) {
  const bytes = encoder.encode(text);
  if (bytes.length > length) throw new Error(`tar field too long: ${text}`);
  block.set(bytes, offset);
}

/** Shell scripts run as they are: a check, a setup or a helper. */
export function mode(path: string): number {
  return path.endsWith(".sh") ? 0o755 : 0o644;
}

function octal(value: number, length: number): string {
  return value.toString(8).padStart(length - 1, "0");
}

/** A ustar path: a name of up to 100 bytes, with the rest of the path in the 155-byte prefix. */
function split(path: string): [string, string] {
  if (encoder.encode(path).length <= 100) return ["", path];
  for (
    let cut = path.indexOf("/");
    cut !== -1;
    cut = path.indexOf("/", cut + 1)
  ) {
    const [prefix, name] = [path.slice(0, cut), path.slice(cut + 1)];
    if (
      encoder.encode(prefix).length <= 155 &&
      encoder.encode(name).length <= 100
    )
      return [prefix, name];
  }
  throw new Error(`path too long for a tar header: ${path}`);
}

function header(file: File): Uint8Array {
  const block = new Uint8Array(512);
  const [prefix, name] = split(file.path);
  field(block, 0, 100, name);
  field(block, 100, 8, octal(mode(file.path), 8));
  field(block, 108, 8, octal(0, 8));
  field(block, 116, 8, octal(0, 8));
  field(block, 124, 12, octal(file.body.length, 12));
  field(block, 136, 12, octal(0, 12));
  field(block, 148, 8, "        ");
  field(block, 156, 1, "0");
  field(block, 257, 6, "ustar\0");
  field(block, 263, 2, "00");
  field(block, 345, 155, prefix);
  const sum = block.reduce((total, byte) => total + byte, 0);
  field(block, 148, 8, `${octal(sum, 7)}\0 `);
  return block;
}

/** A gzipped ustar archive of the files, in their order. */
export function archive(files: File[]): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const file of files) {
    parts.push(
      header(file),
      file.body,
      new Uint8Array((512 - (file.body.length % 512)) % 512),
    );
  }
  parts.push(new Uint8Array(1024));
  return gzipSync(Buffer.concat(parts), { level: 9 });
}
