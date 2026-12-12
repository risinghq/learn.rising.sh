// The shape of `course.json` and `courses.json`, written by rising.content.compiler, and the
// facts the screens derive from it. Everything here is pure: no progress source, no DOM.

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

export type Unit = { title: string; lessons: string[] };

export type Course = {
  slug: string;
  title: string;
  lang: "en" | "es";
  summary: string;
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
};

export type Card = {
  slug: string;
  title: string;
  lang: "en" | "es";
  summary: string;
  lessons: number;
  exercises: number;
};

/** A step's place in the course; `n` counts from 1, as in the URL. */
export type Place = { lesson: Lesson; n: number };

export function exercise(step: Step): Exercise | undefined {
  return "exercise" in step ? step.exercise : undefined;
}

export function reading(step: Step): string | undefined {
  return "html" in step ? step.html : undefined;
}

export function exercises(steps: Step[]): string[] {
  return steps.flatMap((step) => exercise(step)?.name ?? []);
}

export function lesson(course: Course, id: string): Lesson | undefined {
  return course.lessons.find((item) => item.id === id);
}

export function places(course: Course): Place[] {
  return course.lessons.flatMap((item) =>
    item.steps.map((_, i) => ({ lesson: item, n: i + 1 })),
  );
}

/** The step before and after `place`, across lesson boundaries. */
export function neighbours(
  course: Course,
  place: Place,
): { back?: Place; next?: Place } {
  const all = places(course);
  const i = all.findIndex(
    (item) => item.lesson.id === place.lesson.id && item.n === place.n,
  );
  return { back: all[i - 1], next: all[i + 1] };
}

/** The first exercise not yet solved, or undefined when every exercise is solved. */
export function nextUnsolved(
  course: Course,
  solved: ReadonlySet<string>,
): Place | undefined {
  return places(course).find((place) => {
    const found = exercise(place.lesson.steps[place.n - 1]!);
    return found !== undefined && !solved.has(found.name);
  });
}

/** A unit as the screens show it, with each lesson's 1-based number across the course. */
export type Module = {
  title: string;
  /** A unit whose only lesson has the unit's title shows as that one lesson. */
  single: boolean;
  lessons: { lesson: Lesson; n: number }[];
};

export function modules(course: Course): Module[] {
  return course.units.map((unit) => {
    const lessons = unit.lessons.flatMap((id) => {
      const found = lesson(course, id);
      return found ? [{ lesson: found, n: lessonNumber(course, id) }] : [];
    });
    return {
      title: unit.title,
      single: lessons.length === 1 && lessons[0]!.lesson.title === unit.title,
      lessons,
    };
  });
}

/** The lesson's 1-based position in the course, as in "Lesson 2". */
export function lessonNumber(course: Course, id: string): number {
  return course.lessons.findIndex((item) => item.id === id) + 1;
}

/** Solved and total exercises among `names`. */
export function tally(
  names: string[],
  solved: ReadonlySet<string>,
): { done: number; total: number } {
  return {
    done: names.filter((name) => solved.has(name)).length,
    total: names.length,
  };
}
