// What a course folder contains: its lessons, steps, exercises and units. No HTML, no progress.
//
// A lesson is `lessons/*.md`. Its `##` headings cut it into reading steps, then it gets one step
// per exercise it names, so the learner reads a little, then does a task. A lesson names its
// exercises in `exercise` blocks (one id per line) or, without a block, by mentioning
// `<course>/<id>`. An exercise belongs to the first lesson that names it. Lessons group into the
// units of `course.toml` by their first exercise.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "smol-toml";
import { h2Lines } from "./markdown";

const EXERCISE_BLOCK = /^```exercise\n([\s\S]*?)^```\n?/gm;
const PULL_LINE = /^(rising pull .*|cd \S+)\n?/gm;
const TEST_PARAGRAPH = /\n*Run `rising test`[^\n]*(\n[^\n]+)*\s*$/;

export type Module = {
  title: string;
  summary?: string;
  exercises: string[];
};

export type Manifest = {
  title: string;
  lang: "en" | "es";
  tagline?: string;
  summary?: string;
  /** The oldest version of each tool the exercises run, as in `git = "2.39"`. */
  requires?: Record<string, string>;
  modules: Module[];
};

/** One page of a lesson: a piece of reading, or one exercise. */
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

/** A title without its leading "3. ": the page shows its own position. */
export function unnumbered(title: string): string {
  return title.replace(/^\d+\.\s+/, "");
}

/** The id a learner types: "1.3" or "03". */
export function short(name: string): string {
  return name.split("-", 1)[0]!;
}

/**
 * The task without the pull and test steps the exercise panel already shows. A readme ends with
 * `rising pull ...`, `cd ...` and a "Run `rising test`" paragraph; the panel prints them once.
 */
export function withoutCommands(task: string): string {
  return task
    .replace(TEST_PARAGRAPH, "\n")
    .replace(/```sh\n[\s\S]*?```/g, (block) =>
      block.includes("rising pull") ? block.replace(PULL_LINE, "") : block,
    )
    .replace(/```sh\n\s*```\n*/g, "");
}

/**
 * A lesson cut at its `##` headings, as title and Markdown under the heading. A section with
 * nothing but `exercise` blocks under its heading is dropped.
 */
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
    return this.manifest.modules.flatMap((module) => module.exercises);
  }

  get figures(): string[] {
    return list(join(this.folder, "figures"), ".js");
  }

  resolve(wanted: string): string | undefined {
    const padded = /^\d+$/.test(wanted) ? wanted.padStart(2, "0") : wanted;
    return this.names.find((name) => padded === name || padded === short(name));
  }

  exerciseFile(name: string, file: string): string[] {
    const path = join(this.folder, "exercises", name, file);
    return existsSync(path) ? lines(read(path)) : [];
  }

  exerciseTitle(name: string): string {
    return heading(this.exerciseFile(name, "readme.md")[0] ?? "");
  }

  /** The readme of an exercise without its title and its commands. */
  task(name: string): string {
    return withoutCommands(
      this.exerciseFile(name, "readme.md").slice(1).join("\n"),
    );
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

  /** The exercises a lesson names: its `exercise` blocks, else its `<course>/<id>` mentions. */
  namedIn(text: string): string[] {
    const blocks = [...text.matchAll(EXERCISE_BLOCK)].map((match) => match[1]!);
    let names: (string | undefined)[];
    if (blocks.length > 0) {
      names = blocks
        .flatMap((block) => block.split(/\s+/).filter(Boolean))
        .map((id) => this.resolve(id));
      if (names.includes(undefined))
        throw new Error(`${this.slug}: a lesson names an unknown exercise`);
    } else {
      const slug = this.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const mention = new RegExp(`\\b${slug}/(\\d+(?:\\.\\d+)?)\\b`, "g");
      names = [...text.matchAll(mention)].map((match) =>
        this.resolve(match[1]!),
      );
    }
    return [...new Set(names.filter((name): name is string => Boolean(name)))];
  }

  exercisesOf(stem: string): string[] {
    return (this.plan.get(stem) ?? []).flatMap((step) =>
      "exercise" in step ? [step.exercise] : [],
    );
  }

  /** Lessons grouped by the unit of their first exercise; one without stays with the one before. */
  units(): { title: string; lessons: string[] }[] {
    const unitOf = new Map(
      this.manifest.modules.flatMap((module) =>
        module.exercises.map((name) => [name, module.title] as const),
      ),
    );
    const units: { title: string; lessons: string[] }[] = [];
    let current = this.manifest.modules[0]!.title;
    for (const stem of this.lessons) {
      const first = this.exercisesOf(stem)[0];
      current = first ? unitOf.get(first)! : current;
      if (units.at(-1)?.title !== current)
        units.push({ title: current, lessons: [] });
      units.at(-1)!.lessons.push(stem);
    }
    return units;
  }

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

/** The stems of a folder's files with this suffix, sorted; none when the folder is missing. */
function list(folder: string, suffix: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => name.endsWith(suffix))
    .toSorted()
    .map((name) => name.slice(0, -suffix.length));
}
