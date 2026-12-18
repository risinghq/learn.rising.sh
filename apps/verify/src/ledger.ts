import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { members, revision } from "@learn/course/bundle";
import { GENERATED } from "@learn/course/languages";

const SKIP = new Set(GENERATED);
const REPO = resolve(import.meta.dir, "../../..");

/** The revision of every file under `parts` of `folder`, `.meta` included. */
export function inputs(folder: string, parts: string[]): string {
  return revision(members(folder, parts, SKIP));
}

export function key(...parts: string[]): string {
  return createHash("sha256").update(parts.join("\0")).digest("hex");
}

/** Modules the verifier loads only through the course compiler. They shape the pages,
 * never what a unit runs, so a change to one keeps every verdict. */
const RENDERING = new Set([
  "packages/course/src/math.ts",
  "packages/course/src/highlight.ts",
]);

/** The `rising` binary that grades and every module the verifier loaded, its
 * dependencies included. Call it after the verifier's imports. Tool versions are
 * keyed per course. */
export function grader(binary: string): string {
  const loaded = Object.keys(require.cache)
    .map((path) => relative(REPO, path))
    .filter((path) => !path.startsWith(".."))
    .map((path) => path.split(sep).join("/"))
    .filter((path) => !RENDERING.has(path));
  const built = createHash("sha256").update(readFileSync(binary)).digest("hex");
  return key(built, inputs(REPO, loaded));
}

/** The keys of the exercises and lessons that passed, one empty file each. */
export class Ledger {
  constructor(private readonly folder: string) {}

  has(entry: string): boolean {
    return existsSync(join(this.folder, entry));
  }

  record(entry: string): void {
    mkdirSync(this.folder, { recursive: true });
    writeFileSync(join(this.folder, entry), "");
  }
}
