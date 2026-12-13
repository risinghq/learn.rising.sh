import {
  exercise,
  lessonRef,
  taskTitle,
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
  Unit,
} from "@learn/course";
export { outline } from "@learn/course";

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

export function lesson(course: Outline, id: string): LessonRef | undefined {
  return course.lessons.find((item) => item.id === id);
}

export type Section = { id: string; title: string; html: string };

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
    if (found?.name === name)
      return { exercise: found, title: taskTitle(step, found) };
  }
  return undefined;
}

export type UnitView = {
  n: number;
  title: string;
  summary: string;
  lessons: LessonRef[];
};

export function units(course: Outline): UnitView[] {
  return course.units.map((unit, i) => ({
    n: i + 1,
    title: unit.title,
    summary: unit.summary,
    lessons: unit.lessons.flatMap((id) => lesson(course, id) ?? []),
  }));
}

function position(course: Outline, id: string): number {
  return course.lessons.findIndex((item) => item.id === id);
}

export function nextLesson(course: Outline, id: string): LessonRef | undefined {
  return course.lessons[position(course, id) + 1];
}

export function previousLesson(
  course: Outline,
  id: string,
): LessonRef | undefined {
  const i = position(course, id);
  return i > 0 ? course.lessons[i - 1] : undefined;
}

export type Spot = { lesson: LessonRef; task: TaskRef };

/** Undefined when every exercise is solved. */
export function nextUnsolved(
  course: Outline,
  solved: ReadonlySet<string>,
): Spot | undefined {
  for (const item of course.lessons)
    for (const task of item.tasks)
      if (!solved.has(task.name)) return { lesson: item, task };
  return undefined;
}

export function after(
  course: Outline,
  lessonId: string,
  name: string,
): { task: TaskRef } | { lesson: LessonRef } | undefined {
  const list = lesson(course, lessonId)?.tasks ?? [];
  const task = list[list.findIndex((item) => item.name === name) + 1];
  if (task) return { task };
  const lessonAfter = nextLesson(course, lessonId);
  return lessonAfter ? { lesson: lessonAfter } : undefined;
}

export function names(item: LessonRef): string[] {
  return item.tasks.map((task) => task.name);
}

export function allExercises(course: Outline): string[] {
  return course.lessons.flatMap(names);
}

export function tally(
  exercises: string[],
  solved: ReadonlySet<string>,
): { done: number; total: number } {
  return {
    done: exercises.filter((name) => solved.has(name)).length,
    total: exercises.length,
  };
}

export function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
