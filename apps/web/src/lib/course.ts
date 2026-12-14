import {
  exercise,
  lessonRef,
  type Exercise,
  type Lesson,
  type LessonRef,
  type Outline,
  type TaskRef,
} from "@learn/course";

export type {
  Card,
  Course,
  Exercise,
  Lesson,
  LessonRef,
  Outline,
  TaskRef,
} from "@learn/course";
export { outline } from "@learn/course";

export type Credit = { role: string; people: Outline["authors"] };

/** One credit per role, in the order the roles first appear in the manifest. */
export function credits(authors: Outline["authors"]): Credit[] {
  const found = new Map<string, Outline["authors"]>();
  for (const author of authors)
    found.set(author.role, [...(found.get(author.role) ?? []), author]);
  return [...found].map(([role, people]) => ({ role, people }));
}

export function courseHref(slug: string): string {
  return `/${slug}/`;
}

export function lessonHref(slug: string, id: string): string {
  return `/${slug}/${id}`;
}

export function exerciseHref(
  slug: string,
  lessonId: string,
  name: string,
): string {
  return `/${slug}/${lessonId}/${name}`;
}

/**
 * A lesson without exercises is complete when the learner marks it, stored as a progress row
 * under this name. Exercise names never hold a colon, so the two cannot meet.
 */
export function readKey(lessonId: string): string {
  return `read:${lessonId}`;
}

export function lesson(course: Outline, id: string): LessonRef | undefined {
  return course.lessons.find((item) => item.id === id);
}

type Section = { id: string; title: string; html: string };

/** The first step is the intro when it has the lesson's title or none. */
export type LessonPage = {
  intro?: string;
  sections: Section[];
  tasks: TaskRef[];
};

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
    tasks: lessonRef(item).tasks,
  };
}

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

export function findExercise(
  item: Lesson,
  name: string,
): { exercise: Exercise; title: string } | undefined {
  for (const step of item.steps) {
    const found = exercise(step);
    if (found?.name === name) return { exercise: found, title: step.title };
  }
  return undefined;
}

export type UnitView = {
  n: number;
  title: string;
  summary: string;
  art: string | null;
  lessons: LessonRef[];
};

export function units(course: Outline): UnitView[] {
  return course.units.map((unit, i) => ({
    n: i + 1,
    title: unit.title,
    summary: unit.summary,
    art: unit.art,
    lessons: unit.lessons.flatMap((id) => lesson(course, id) ?? []),
  }));
}

function position(course: Outline, id: string): number {
  return course.lessons.findIndex((item) => item.id === id);
}

/**
 * What follows a page in reading order. A lesson page lists its own exercises, so the lesson
 * after it comes next; an exercise is followed by its sibling, then by the next lesson.
 * Undefined at the end of the course.
 */
export function upNext(
  course: Outline,
  lessonId: string,
  taskName?: string,
): { task: TaskRef } | { lesson: LessonRef } | undefined {
  const list = taskName ? (lesson(course, lessonId)?.tasks ?? []) : [];
  const task = list[list.findIndex((item) => item.name === taskName) + 1];
  if (task) return { task };
  const after = course.lessons[position(course, lessonId) + 1];
  return after ? { lesson: after } : undefined;
}

/**
 * What comes before a page in reading order. An exercise follows its earlier sibling, and the
 * first exercise follows its own lesson. Undefined on the first lesson.
 */
export function previous(
  course: Outline,
  lessonId: string,
  taskName?: string,
): { task: TaskRef } | { lesson: LessonRef } | undefined {
  const here = lesson(course, lessonId);
  if (taskName && here) {
    const i = here.tasks.findIndex((item) => item.name === taskName);
    return i > 0 ? { task: here.tasks[i - 1]! } : { lesson: here };
  }
  const before = course.lessons[position(course, lessonId) - 1];
  return before ? { lesson: before } : undefined;
}
