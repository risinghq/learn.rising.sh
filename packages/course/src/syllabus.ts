// A course folder read as lessons, steps, exercises and units, before any rendering. The folder
// layout is in docs/lessons.md.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "smol-toml";
import { h2Lines } from "./markdown";
import type { Language } from "./types";

const EXERCISE_BLOCK = /^```exercise\n([\s\S]*?)^```\n?/gm;

export type ManifestUnit = {
  title: string;
  summary?: string;
  exercises: string[];
};

export type Manifest = {
  title: string;
  language: Language;
  tagline?: string;
  summary?: string;
  requires?: Record<string, string>;
  units: ManifestUnit[];
};

export type Step =
  | { title: string; text: string }
  | { title: string; exercise: string };

/** Lines without the empty one a final newline leaves. */
export function lines(text: string): string[] {
  const found = text.split("\n");
  if (found.at(-1) === "") found.pop();
  return found;
}

function heading(line: string): string {
  return line.replace(/^[#\s]+/, "").trim();
}

export function unnumbered(title: string): string {
  return title.replace(/^\d+\.\s+/, "");
}

/** A lesson cut at its `##` headings. A section that holds only `exercise` blocks is dropped. */
export function sections(text: string): { title: string; body: string }[] {
  const all = lines(text);
  const starts = h2Lines(text);
  const begins = [0, ...starts];
  const ends = [...starts, all.length];
  const found = [];
  for (const [i, begin] of begins.entries()) {
    const chunk = all.slice(begin, ends[i]);
    const body = chunk.slice(1).join("\n");
    if (chunk.length === 0 || !body.replace(EXERCISE_BLOCK, "").trim())
      continue;
    const title = heading(chunk[0]!);
    found.push({ title: begin === 0 ? unnumbered(title) : title, body });
  }
  return found;
}

export class Syllabus {
  readonly slug: string;
  readonly manifest: Manifest;
  readonly lessons: string[];
  readonly plan: Map<string, Step[]>;

  constructor(readonly folder: string) {
    this.slug = basename(folder);
    this.manifest = parse(read(join(folder, "course.toml"))) as Manifest;
    this.lessons = list(join(folder, "lessons"), ".md");
    this.plan = this.steps();
  }

  get names(): string[] {
    return this.manifest.units.flatMap((unit) => unit.exercises);
  }

  get figures(): string[] {
    return list(join(this.folder, "figures"), ".js");
  }

  exerciseFile(name: string, file: string): string[] {
    const path = join(this.folder, "exercises", name, file);
    return existsSync(path) ? lines(read(path)) : [];
  }

  exerciseTitle(name: string): string {
    return heading(this.exerciseFile(name, "readme.md")[0] ?? "");
  }

  task(name: string): string {
    return this.exerciseFile(name, "readme.md").slice(1).join("\n");
  }

  hints(name: string): string {
    return this.exerciseFile(name, "hints.md").slice(1).join("\n");
  }

  lessonText(stem: string): string {
    return read(join(this.folder, "lessons", `${stem}.md`));
  }

  lessonTitle(stem: string): string {
    return unnumbered(heading(lines(this.lessonText(stem))[0] ?? ""));
  }

  namedIn(text: string): string[] {
    const named = [...text.matchAll(EXERCISE_BLOCK)].flatMap((match) =>
      match[1]!.split(/\s+/).filter(Boolean),
    );
    const known = new Set(this.names);
    const unknown = named.filter((name) => !known.has(name));
    if (unknown.length > 0)
      throw new Error(
        `${this.slug}: lessons name exercises not in course.toml: ${unknown.join(", ")}`,
      );
    return [...new Set(named)];
  }

  exercisesOf(stem: string): string[] {
    return (this.plan.get(stem) ?? []).flatMap((step) =>
      "exercise" in step ? [step.exercise] : [],
    );
  }

  /** Lessons grouped by the unit of their first exercise; one without stays with the one before. */
  units(): { title: string; lessons: string[] }[] {
    const unitOf = new Map(
      this.manifest.units.flatMap((unit) =>
        unit.exercises.map((name) => [name, unit.title] as const),
      ),
    );
    const units: { title: string; lessons: string[] }[] = [];
    let current = this.manifest.units[0]!.title;
    for (const stem of this.lessons) {
      const first = this.exercisesOf(stem)[0];
      current = first ? unitOf.get(first)! : current;
      if (units.at(-1)?.title !== current)
        units.push({ title: current, lessons: [] });
      units.at(-1)!.lessons.push(stem);
    }
    return units;
  }

  /** An exercise belongs to the first lesson that names it, after that lesson's reading. */
  private steps(): Map<string, Step[]> {
    const taken = new Set<string>();
    const plan = new Map<string, Step[]>();
    for (const stem of this.lessons) {
      const text = this.lessonText(stem);
      const reading: Step[] = sections(text).map(({ title, body }) => ({
        title,
        text: body,
      }));
      const fresh = this.namedIn(text).filter((name) => !taken.has(name));
      for (const name of fresh) taken.add(name);
      plan.set(stem, [
        ...reading,
        ...fresh.map((name) => ({
          title: this.exerciseTitle(name),
          exercise: name,
        })),
      ]);
    }
    return plan;
  }
}

function read(path: string): string {
  return readFileSync(path, "utf8");
}

function list(folder: string, suffix: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(suffix))
    .toSorted()
    .map((name) => name.slice(0, -suffix.length));
}
