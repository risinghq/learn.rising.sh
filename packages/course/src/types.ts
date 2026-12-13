type Toolchain = {
  /** Folders a run writes inside a course, which no course input may use as a name. */
  generated: string[];
  /** System programs a grade runs that mise.toml does not pin. */
  programs: string[];
};

export const TOOLCHAINS = {
  python: {
    generated: ["__pycache__", ".pytest_cache", ".venv"],
    programs: [],
  },
  shell: { generated: [], programs: ["bash"] },
} satisfies Record<string, Toolchain>;

export type Language = keyof typeof TOOLCHAINS;

export const LANGUAGES = Object.keys(TOOLCHAINS) as Language[];

export const GENERATED: string[] = Object.values(TOOLCHAINS).flatMap(
  (toolchain) => toolchain.generated,
);

export type Exercise = {
  name: string;
  task: string;
  hints: string[];
};

export type Step =
  | { title: string; html: string }
  | { title: string; exercise: Exercise };

export type Lesson = { id: string; title: string; steps: Step[] };

export type Unit = { title: string; summary: string; lessons: string[] };

/** What `rising` needs of a course: the manifest of its exercise pack. */
export type Pack = {
  slug: string;
  revision: string;
  title: string;
  language: Language;
  /** In course order. */
  exercises: PackExercise[];
  /** The oldest version of each tool, as in `{ git: "2.39" }`. */
  requires: Record<string, string>;
  /** Null for a course without a runtime project. */
  runtime: string | null;
};

/** What the site shows of a course. */
export type Course = {
  slug: string;
  revision: string;
  title: string;
  language: Language;
  tagline: string;
  summary: string;
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
};

export type TaskRef = { name: string; title: string };

/** The task and hints in Markdown, which the terminal renders itself. */
export type PackExercise = TaskRef & {
  unit: string;
  task: string;
  hints: string[];
};

export type LessonRef = { id: string; title: string; tasks: TaskRef[] };

export type Outline = Pick<
  Course,
  "slug" | "revision" | "title" | "language" | "tagline" | "summary" | "units"
> & {
  lessons: LessonRef[];
};

export type Card = {
  slug: string;
  /** The live revision of the exercise pack, which a solve records. */
  pack: string;
  /** The live revision of the site's pages and figures. */
  content: string;
  title: string;
  tagline: string;
  /** Null for a course with no lessons. */
  first: { id: string; title: string } | null;
  lessons: number;
  exercises: number;
};
