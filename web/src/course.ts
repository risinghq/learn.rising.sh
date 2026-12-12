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

export type Unit = { title: string; summary: string; lessons: string[] };

export type Course = {
  slug: string;
  title: string;
  lang: "en" | "es";
  /** One line for the catalog card. */
  tagline: string;
  /** What the course teaches, under its title on the course page. */
  summary: string;
  units: Unit[];
  lessons: Lesson[];
  figures: string[];
};

export type Card = {
  slug: string;
  title: string;
  lang: "en" | "es";
  tagline: string;
  /** The first lesson, where the card's button leads; null for a course with no lessons. */
  first: { id: string; title: string } | null;
  lessons: number;
  exercises: number;
};

export function exercise(step: Step): Exercise | undefined {
  return "exercise" in step ? step.exercise : undefined;
}

export function exercises(steps: Step[]): string[] {
  return steps.flatMap((step) => exercise(step)?.name ?? []);
}

export function lesson(course: Course, id: string): Lesson | undefined {
  return course.lessons.find((item) => item.id === id);
}

/** A reading step as a section of the lesson page; `id` is its anchor. */
export type Section = { id: string; title: string; html: string };

/**
 * A lesson as one long page: the intro under its title, the reading sections, then the
 * exercises. The first step is the intro when it has the lesson's title or none.
 */
export type LessonPage = {
  intro?: string;
  sections: Section[];
  tasks: Task[];
};

/** An exercise with its step's title. A step with no title is named by the exercise's short name. */
export type Task = { exercise: Exercise; title: string };

export function tasks(item: Lesson): Task[] {
  return item.steps.flatMap((step) => {
    const found = exercise(step);
    return found
      ? [{ exercise: found, title: step.title || shortName(found) }]
      : [];
  });
}

export function lessonPage(item: Lesson): LessonPage {
  const readings = item.steps.flatMap((step) => ("html" in step ? [step] : []));
  const first = readings[0];
  const hasIntro =
    first !== undefined &&
    item.steps[0] === first &&
    (first.title === "" || first.title === item.title);
  const taken = new Set<string>();
  return {
    intro: hasIntro ? first.html : undefined,
    sections: readings.slice(hasIntro ? 1 : 0).map((step, i) => ({
      id: anchor(step.title, i + 1, taken),
      title: step.title,
      html: step.html,
    })),
    tasks: tasks(item),
  };
}

/** A URL fragment for a section title, unique within the page. */
function anchor(title: string, n: number, taken: Set<string>): string {
  const base =
    title
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `s${n}`;
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
  taken.add(id);
  return id;
}

export function findTask(item: Lesson, name: string): Task | undefined {
  return tasks(item).find((task) => task.exercise.name === name);
}

/** The exercise name without its id, as in "bell-distinto" for "1.1-bell-distinto". */
export function shortName(item: Exercise): string {
  return item.name.startsWith(`${item.id}-`)
    ? item.name.slice(item.id.length + 1)
    : item.name;
}

/**
 * A unit as the screens show it. "Unidad 1 · Tu primer circuito" splits into a label and a
 * name; a title without the separator is all name, and the screen numbers it.
 */
export type UnitView = {
  n: number;
  label?: string;
  name: string;
  summary: string;
  lessons: { lesson: Lesson; n: number }[];
};

export function units(course: Course): UnitView[] {
  return course.units.map((unit, i) => {
    const cut = unit.title.indexOf(" · ");
    return {
      n: i + 1,
      label: cut < 0 ? undefined : unit.title.slice(0, cut),
      name: cut < 0 ? unit.title : unit.title.slice(cut + 3),
      summary: unit.summary,
      lessons: unit.lessons.flatMap((id) => {
        const found = lesson(course, id);
        return found ? [{ lesson: found, n: lessonNumber(course, id) }] : [];
      }),
    };
  });
}

export function unitOf(course: Course, id: string): UnitView | undefined {
  return units(course).find((unit) =>
    unit.lessons.some((item) => item.lesson.id === id),
  );
}

/** The lesson's 1-based position in the course, as in "Lesson 2". */
export function lessonNumber(course: Course, id: string): number {
  return course.lessons.findIndex((item) => item.id === id) + 1;
}

export function nextLesson(course: Course, id: string): Lesson | undefined {
  return course.lessons[lessonNumber(course, id)];
}

export function previousLesson(course: Course, id: string): Lesson | undefined {
  const n = lessonNumber(course, id);
  return n > 1 ? course.lessons[n - 2] : undefined;
}

/** A task with the lesson it belongs to. */
export type Spot = { lesson: Lesson; task: Task };

/** The first exercise not yet solved, or undefined when every exercise is solved. */
export function nextUnsolved(
  course: Course,
  solved: ReadonlySet<string>,
): Spot | undefined {
  for (const item of course.lessons)
    for (const task of tasks(item))
      if (!solved.has(task.exercise.name)) return { lesson: item, task };
  return undefined;
}

/** Where an exercise page's pager leads: the next exercise of the lesson, else the next lesson. */
export function after(
  course: Course,
  item: Lesson,
  name: string,
): { task: Task } | { lesson: Lesson } | undefined {
  const list = tasks(item);
  const i = list.findIndex((task) => task.exercise.name === name);
  const task = list[i + 1];
  if (task) return { task };
  const lessonAfter = nextLesson(course, item.id);
  return lessonAfter ? { lesson: lessonAfter } : undefined;
}

export function allExercises(course: Course): string[] {
  return course.lessons.flatMap((item) => exercises(item.steps));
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

export function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
