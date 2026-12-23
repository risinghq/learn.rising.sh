import type { Block } from "./blocks";
import type { Language } from "./languages";
import type { Level } from "./syllabus";

export type Exercise = {
  name: string;
  task: string;
  hints: string[];
};

export type Step =
  | {
      title: string;
      blocks: Block[];
    }
  | { title: string; exercise: Exercise };

export type Lesson = { id: string; title: string; steps: Step[] };

/** Someone who wrote or reviewed a course. `role` reads as "Written by" or "Reviewed by". */
export type Author = {
  name: string;
  role: string;
  url: string | null;
};

/** `art` is the stem of a picture under `art/` in the course's content folder. */
export type Unit = {
  title: string;
  summary: string;
  art: string | null;
  /** What to keep from the unit, one fact each. Older revisions lack it. */
  remember?: string[];
  lessons: string[];
};

/** What `rising` needs of a course: the manifest of its exercise pack. */
export type Pack = {
  format: number;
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
  level: Level;
  /** The author's `hours` when set, else an estimate from the lessons and exercises. */
  minutes: number;
  tagline: string;
  summary: string;
  /** The cover picture's stem under `art/`. */
  art: string | null;
  /** The bucket folder of the intro video, its poster and captions. Older revisions lack it. */
  video?: string | null;
  authors: Author[];
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
};

export type TaskRef = {
  name: string;
  title: string;
  /** The lesson section that teaches it. Absent when it comes before the first section. */
  section?: string;
};

/** The task and hints in Markdown, which the terminal renders itself. */
export type PackExercise = TaskRef & {
  unit: string;
  task: string;
  hints: string[];
};

export type LessonRef = {
  id: string;
  title: string;
  /** The opening of the lesson as plain text. */
  summary: string;
  tasks: TaskRef[];
  /** The ids of its sections, in order. */
  sections: string[];
  /** The ids of its written questions. */
  questions: string[];
};

export type Outline = Pick<
  Course,
  | "slug"
  | "revision"
  | "title"
  | "language"
  | "level"
  | "minutes"
  | "tagline"
  | "summary"
  | "art"
  | "video"
  | "authors"
  | "units"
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
  language: Language;
  art: string | null;
  /** Null for a course with no lessons. */
  first: { id: string; title: string } | null;
  lessons: number;
  exercises: number;
};
