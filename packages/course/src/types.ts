// The shape of `course.json` and `courses.json`, which every page and client reads.
//
// A course is units of lessons, and a lesson is steps. A step is reading (`html`) or one exercise
// (`exercise`), whose task and hints are already HTML. This file imports nothing, so a client can
// take the types without the compiler's dependencies.

export type Exercise = {
  name: string;
  id: string;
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
  /** The hash of the files a learner gets (bundle.ts); it changes only when they do. */
  revision: string;
  title: string;
  lang: "en" | "es";
  /** One line for the catalog card. */
  tagline: string;
  /** What the course teaches, under its title on the course page. */
  summary: string;
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
  /** Every exercise in the order of course.toml, lessons or not: what `rising list` shows. */
  exercises: (TaskRef & { unit: string })[];
  /** The oldest version of each tool the exercises run, as in `{ git: "2.39" }`. */
  requires: Record<string, string>;
  /**
   * The hash of the locked runtime project (bundle.ts), or null when the exercises need none. It
   * names the course's environment on a learner's machine.
   */
  runtime: string | null;
};

/** An exercise as the outline names it: enough to link to it and count it as solved. */
export type TaskRef = { name: string; id: string; title: string };

export type LessonRef = { id: string; title: string; tasks: TaskRef[] };

/**
 * A course without its reading and exercise bodies. Every page of a course needs it; only the
 * lesson and exercise pages need a full `Lesson`.
 */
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
  lang: "en" | "es";
  tagline: string;
  /** The first lesson, where the card's button leads; null for a course with no lessons. */
  first: { id: string; title: string } | null;
  lessons: number;
  exercises: number;
};
