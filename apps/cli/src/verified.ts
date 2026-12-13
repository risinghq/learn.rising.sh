import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { members, revision } from "@learn/course/bundle";
import { GENERATED } from "@learn/course/types";

const SKIP = new Set(GENERATED);
const REPO = resolve(import.meta.dir, "../../..");
const TOOLS = ["mise.toml", "bun.lock"];

/** The revision of every file under `parts` of `folder`, `.meta` included. */
export function inputs(folder: string, parts: string[]): string {
  return revision(members(folder, parts, SKIP));
}

/** The revision of the source modules this process has loaded and of the
 * pinned tool and package versions. Call it after the grader's imports. */
export function grader(): string {
  const loaded = Object.keys(require.cache)
    .map((path) => relative(REPO, path))
    .filter((path) => !path.startsWith("..") && !path.includes("node_modules"))
    .map((path) => path.split(sep).join("/"));
  return inputs(REPO, [...loaded, ...TOOLS]);
}

export function key(...parts: string[]): string {
  return createHash("sha256").update(parts.join("\0")).digest("hex");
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
