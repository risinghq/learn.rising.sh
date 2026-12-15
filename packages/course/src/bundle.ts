import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import type { File } from "./tar";
import { GENERATED, LANGUAGES, type Language } from "./languages";

/** The folders `rising` reads; lessons, figures and art are the site's alone. */
export const PACK_PARTS = ["runtime", "support", "exercises"];

const SKIP = new Set([".meta", ...GENERATED]);

export function members(folder: string, parts: string[], skip = SKIP): File[] {
  const found: File[] = [];
  const walk = (path: string) => {
    const name = relative(folder, path).split(sep);
    if (name.some((part) => skip.has(part))) return;
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path)) walk(join(path, entry));
    } else {
      found.push({ path: name.join("/"), body: readFileSync(path) });
    }
  };
  for (const part of parts) {
    if (existsSync(join(folder, part))) walk(join(folder, part));
  }
  return found.toSorted((a, b) =>
    a.path < b.path ? -1 : a.path > b.path ? 1 : 0,
  );
}

/**
 * Each exercise's solution, as `solutions/<exercise>/<file>`. The file has the
 * name of the one the learner edits, so `rising solution` can compare the two;
 * a script exercise has no such file and keeps `solution<extension>`.
 */
export function solutions(folder: string, language: Language): File[] {
  const { extension, source } = LANGUAGES[language];
  const root = join(folder, "exercises");
  if (!existsSync(root)) return [];
  return readdirSync(root)
    .toSorted()
    .flatMap((name) => {
      const path = join(root, name, ".meta", `solution${extension}`);
      if (!existsSync(path)) return [];
      const file = source ? source(name) : `solution${extension}`;
      return [{ path: `solutions/${name}/${file}`, body: readFileSync(path) }];
    });
}

/** Null for a course without a runtime project. */
export function runtimeRevision(folder: string): string | null {
  const files = members(folder, ["runtime"]);
  return files.length > 0 ? revision(files) : null;
}

export function revision(files: File[]): string {
  const hash = createHash("sha256");
  for (const file of files) {
    hash.update(`${file.path}\0${file.body.length}\0`);
    hash.update(file.body);
  }
  return hash.digest("hex").slice(0, 12);
}
