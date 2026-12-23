import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "smol-toml";
import { isMarked, MARKS } from "./highlight";
import { codeFences, fences, h2Lines, isBlank, listItems } from "./markdown";
import { NAMES, type Language } from "./languages";
import { scene } from "./git";
import { GIT_PLAYGROUND, PLAYGROUNDS, unavailable } from "./playground";

export type ManifestUnit = {
  title: string;
  summary?: string;
  /** The stem of a picture in `art/`, as `"loop"` for `art/loop.webp`. */
  art?: string;
  /** What to keep from the unit, one fact each. */
  remember?: string[];
  lessons: string[];
};

export type ManifestAuthor = {
  name: string;
  /** "Written by" when unset. */
  role?: string;
  /** An https link to the person's page. */
  url?: string;
};

export const LEVELS = ["beginner", "intermediate", "advanced"] as const;

export type Level = (typeof LEVELS)[number];

export type Manifest = {
  title: string;
  language: Language;
  level: Level;
  /** Replaces the estimate from lesson and exercise counts when the author knows better. */
  hours?: number;
  tagline?: string;
  summary?: string;
  /** The course's cover picture in `art/`. */
  art?: string;
  /** The bucket folder that holds the course's intro video. */
  video?: string;
  authors?: ManifestAuthor[];
  requires?: Record<string, string>;
  verify?: Checking;
  units: ManifestUnit[];
};

/** How the verifier stands in for a learner's machine. */
export type Checking = {
  /** Set while grading, in place of the learner's own configuration. */
  environment?: Record<string, string>;
  /** A command run in a fresh exercise, whose output two setups must agree on. */
  fingerprint?: string[];
  /** Whether a release also waits for the course to pass on a Mac. */
  macos?: boolean;
  /** Linux container images CI also checks the course in, such as one that ships the
   * oldest version `[requires]` names. */
  images?: string[];
};

const strings = (value: unknown): boolean =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

function checkingFaults(value: unknown): string[] {
  if (value === undefined) return [];
  const { environment, fingerprint, macos, images } = value as Checking;
  const faults: string[] = [];
  if (macos !== undefined && typeof macos !== "boolean")
    faults.push("verify.macos in course.toml is true or false");
  if (images !== undefined && !strings(images))
    faults.push("verify.images in course.toml is a list of strings");
  if (
    environment !== undefined &&
    !strings(Object.values(environment as object))
  )
    faults.push("[verify.environment] in course.toml holds only strings");
  if (
    fingerprint !== undefined &&
    !(strings(fingerprint) && fingerprint.length)
  )
    faults.push("verify.fingerprint in course.toml is a list of strings");
  return faults;
}

function authorFaults(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return ["authors in course.toml is [[authors]]"];
  return value.flatMap((item, at) => {
    const { name, role, url } = item as Partial<ManifestAuthor>;
    const where = `author ${at + 1} in course.toml`;
    const faults: string[] = [];
    if (typeof name !== "string" || name === "")
      faults.push(`${where} needs a name`);
    if (role !== undefined && typeof role !== "string")
      faults.push(`${where} has a role that is not text`);
    if (
      url !== undefined &&
      !(typeof url === "string" && url.startsWith("https://"))
    )
      faults.push(`${where} has a url that does not start with https://`);
    return faults;
  });
}

export type Step =
  | { title: string; text: string }
  | { title: string; exercise: string };

export function lines(text: string): string[] {
  const found = text.split("\n");
  if (found.at(-1) === "") found.pop();
  return found;
}

function heading(line: string): string {
  return line.replace(/^[#\s]+/, "").trim();
}

type Section = { title: string; body: string; exercises: string[] };

function sections(text: string): Section[] {
  const all = lines(text);
  const starts = h2Lines(text);
  return [0, ...starts].map((begin, i) => {
    const [title = "", ...rest] = all.slice(begin, starts[i] ?? all.length);
    const body = rest.join("\n");
    return { title: heading(title), body, exercises: namedIn(body) };
  });
}

export function namedIn(text: string): string[] {
  return fences(text)
    .filter((fence) => fence.info === "exercise")
    .flatMap((fence) => fence.code.split(/\s+/).filter(Boolean));
}

export class Syllabus {
  readonly slug: string;
  readonly manifest: Manifest;
  readonly lessons: string[];
  readonly plan: Map<string, Step[]>;

  constructor(readonly folder: string) {
    this.slug = basename(folder);
    this.manifest = this.readManifest();
    this.lessons = this.manifest.units.flatMap((unit) => unit.lessons);
    this.check();
    this.plan = new Map(this.lessons.map((stem) => [stem, this.steps(stem)]));
  }

  get figures(): string[] {
    return list(join(this.folder, "figures"), ".js");
  }

  private get artNames(): string[] {
    const { art, units } = this.manifest;
    return [art, ...units.map((unit) => unit.art)].filter(
      (name): name is string => name !== undefined,
    );
  }

  exercisesOf(stem: string): string[] {
    return namedIn(this.lessonText(stem));
  }

  private sheet(name: string, file: string): { title: string; body: string } {
    const path = join(this.folder, "exercises", name, file);
    const [first = "", ...rest] = existsSync(path) ? lines(read(path)) : [];
    return first.startsWith("# ")
      ? { title: heading(first), body: rest.join("\n").trim() }
      : { title: "", body: [first, ...rest].join("\n").trim() };
  }

  exerciseTitle(name: string): string {
    return this.sheet(name, "readme.md").title || name;
  }

  task(name: string): string {
    return this.sheet(name, "readme.md").body;
  }

  hints(name: string): string[] {
    return hintItems(this.sheet(name, "hints.md").body);
  }

  /** Every Markdown file the site renders, by its path in the course. */
  private pages(): [string, string][] {
    const lessons = this.lessons.map((stem): [string, string] => [
      `lessons/${stem}.md`,
      this.lessonText(stem),
    ]);
    const sheets = folderNames(join(this.folder, "exercises")).flatMap((name) =>
      ["readme.md", "hints.md"].flatMap((file): [string, string][] => {
        const path = join(this.folder, "exercises", name, file);
        return existsSync(path)
          ? [[`exercises/${name}/${file}`, read(path)]]
          : [];
      }),
    );
    return [...lessons, ...sheets];
  }

  lessonText(stem: string): string {
    return read(join(this.folder, "lessons", `${stem}.md`));
  }

  lessonTitle(stem: string): string {
    return heading(lines(this.lessonText(stem))[0] ?? "");
  }

  private readManifest(): Manifest {
    const data = parse(read(join(this.folder, "course.toml")));
    const faults: string[] = [];
    if (typeof data.title !== "string") faults.push("course.toml has no title");
    if (!NAMES.includes(data.language as Language))
      faults.push(
        `course.toml names language ${String(data.language)}; rising knows ${NAMES.join(", ")}`,
      );
    if (!LEVELS.includes(data.level as Level))
      faults.push(`course.toml level is one of ${LEVELS.join(", ")}`);
    if (
      data.hours !== undefined &&
      !(typeof data.hours === "number" && data.hours > 0)
    )
      faults.push("course.toml hours is a number above 0");
    const units = Array.isArray(data.units) ? data.units : [];
    if (units.length === 0) faults.push("course.toml has no [[units]]");
    units.forEach((unit, at) => {
      const {
        title,
        lessons,
        art,
        remember = [],
      } = unit as Partial<ManifestUnit>;
      if (typeof title !== "string" || !Array.isArray(lessons))
        faults.push(`unit ${at + 1} in course.toml needs a title and lessons`);
      if (!artName(art))
        faults.push(`unit ${at + 1} in course.toml names art ${String(art)}`);
      if (!strings(remember))
        faults.push(
          `unit ${at + 1} in course.toml: remember is a list of strings`,
        );
    });
    if (!artName(data.art))
      faults.push(`course.toml names art ${String(data.art)}`);
    if (
      data.video !== undefined &&
      !(typeof data.video === "string" && /^[0-9a-f]{12}$/.test(data.video))
    )
      faults.push("course.toml video is 12 characters of a SHA-256");
    faults.push(...checkingFaults(data.verify));
    faults.push(...authorFaults(data.authors));
    if (faults.length > 0) this.fail(faults);
    return data as Manifest;
  }

  private check(): void {
    const lessonFaults = mismatch(
      "lesson",
      { where: "course.toml", names: this.lessons },
      { where: "lessons/", names: list(join(this.folder, "lessons"), ".md") },
    );
    if (lessonFaults.length > 0) this.fail(lessonFaults);
    const markFaults = this.pages().flatMap(([where, text]) =>
      codeFences(text)
        .filter(({ info }) => !isMarked(info))
        .map(
          ({ info, line }) =>
            `${where}:${line} marks a code block \`${info}\`; mark it ${MARKS}`,
        ),
    );
    if (markFaults.length > 0) this.fail(markFaults);
    const playgroundFaults = this.playgroundFaults();
    if (playgroundFaults.length > 0) this.fail(playgroundFaults);
    const exerciseFaults = mismatch(
      "exercise",
      {
        where: "the lessons",
        names: this.lessons.flatMap((stem) => this.exercisesOf(stem)),
      },
      {
        where: "exercises/",
        names: folderNames(join(this.folder, "exercises")),
      },
    );
    if (exerciseFaults.length > 0) this.fail(exerciseFaults);
    const artFaults = mismatch(
      "art",
      { where: "course.toml", names: this.artNames },
      { where: "art/", names: list(join(this.folder, "art"), ".webp") },
    );
    if (artFaults.length > 0) this.fail(artFaults);
  }

  private playgroundFaults(): string[] {
    return [...this.pythonFaults(), ...this.gitFaults()];
  }

  private gitFaults(): string[] {
    return this.lessons.flatMap((stem) =>
      fences(this.lessonText(stem))
        .filter(({ info }) => info === GIT_PLAYGROUND)
        .flatMap(({ line, code }) => {
          try {
            scene(code);
            return [];
          } catch (error) {
            return [`lessons/${stem}.md:${line} ${(error as Error).message}`];
          }
        }),
    );
  }

  private pythonFaults(): string[] {
    const [main] = PLAYGROUNDS.python;
    const blocks = this.lessons.flatMap((stem) =>
      fences(this.lessonText(stem))
        .filter(({ info }) => info === main.fence)
        .map(({ line, code }) => ({ line, code, where: `lessons/${stem}.md` })),
    );
    if (blocks.length === 0) return [];
    if (this.manifest.language !== "python")
      return blocks.map(
        ({ where, line }) =>
          `${where}:${line} is a Python playground in a ${this.manifest.language} course`,
      );
    const dependencies = this.pythonDependencies();
    return blocks.flatMap(({ where, line, code }) =>
      unavailable(code, dependencies).map(
        (name) =>
          `${where}:${line} imports ${name}, which a browser playground cannot load; mark it \`python\``,
      ),
    );
  }

  /** The import names of runtime/pyproject.toml's dependencies, version limits removed. */
  private pythonDependencies(): string[] {
    const path = join(this.folder, "runtime", "pyproject.toml");
    if (!existsSync(path)) return [];
    const project = parse(read(path)).project as
      | { dependencies?: string[] }
      | undefined;
    return (project?.dependencies ?? []).map((spec) =>
      spec
        .split(/[\s<>=!~;[]/)[0]!
        .toLowerCase()
        .replaceAll("-", "_"),
    );
  }

  private fail(faults: string[]): never {
    throw new Error(`${this.slug}:\n  ${faults.join("\n  ")}`);
  }

  /** Each section, then the exercises it names. A section that only names exercises has no text to show. */
  private steps(stem: string): Step[] {
    const steps: Step[] = [];
    for (const { title, body, exercises } of sections(this.lessonText(stem))) {
      if (!isBlank(body)) steps.push({ title, text: body });
      for (const name of exercises) {
        steps.push({ title: this.exerciseTitle(name), exercise: name });
      }
    }
    return steps;
  }
}

type Names = { where: string; names: string[] };

function mismatch(kind: string, declared: Names, present: Names): string[] {
  const onDisk = new Set(present.names);
  const listed = new Set(declared.names);
  const repeated = declared.names.filter(
    (name, i) => declared.names.indexOf(name) !== i,
  );
  const missing = (from: Names, to: Names, set: Set<string>) =>
    from.names
      .filter((name) => !set.has(name))
      .map(
        (name) => `${kind} ${name} is in ${from.where} but not in ${to.where}`,
      );
  return [
    ...[...new Set(repeated)].map(
      (name) => `${kind} ${name} is named twice in ${declared.where}`,
    ),
    ...missing({ ...declared, names: [...listed] }, present, onDisk),
    ...missing(present, declared, listed),
  ];
}

/** One hint per top-level list item; text without a list is one hint. */
function hintItems(text: string): string[] {
  const items = listItems(text);
  if (items.length > 0) return items;
  return text ? [text] : [];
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

const artName = (value: unknown): boolean =>
  value === undefined || (typeof value === "string" && /^[\w-]+$/.test(value));

function folderNames(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();
}
