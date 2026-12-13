// The shape of `course.json` and `courses.json`. This file imports nothing, so a client takes the
// types without the compiler's dependencies.

export type Language = "python" | "shell";

export type Exercise = {
  name: string;
  task: string;
  /** One HTML fragment per hint, shown one at a time. */
  hints: string[];
};

export type Step =
  | { title: string; html: string }
  | { title: string; exercise: Exercise };

export type Lesson = { id: string; title: string; steps: Step[] };

export type Unit = { title: string; summary: string; lessons: string[] };

export type Course = {
  slug: string;
  /** The hash of the files a learner gets; it changes only when they do. */
  revision: string;
  title: string;
  language: Language;
  tagline: string;
  summary: string;
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
  /** Every exercise in course.toml order, in a lesson or not: what `rising list` shows. */
  exercises: (TaskRef & { unit: string })[];
  /** The oldest version of each tool the exercises run, as in `{ git: "2.39" }`. */
  requires: Record<string, string>;
  /** The hash of the locked runtime project, or null for a course without one. */
  runtime: string | null;
};

export type TaskRef = { name: string; title: string };

export type LessonRef = { id: string; title: string; tasks: TaskRef[] };

/** A course without its reading and exercise bodies, which only lesson and exercise pages need. */
export type Outline = Omit<
  Course,
  "lessons" | "figures" | "exercises" | "requires" | "runtime"
> & {
  lessons: LessonRef[];
};

export type Card = {
  slug: string;
  revision: string;
  title: string;
  tagline: string;
  /** The first lesson, or null for a course with no lessons. */
  first: { id: string; title: string } | null;
  lessons: number;
  exercises: number;
};
