import type { LessonRef, Outline, TaskRef } from "./types";

export type Visit = { task: TaskRef; lessonId: string } | { lesson: LessonRef };

function position(course: Outline, id: string): number {
  return course.lessons.findIndex((item) => item.id === id);
}

/**
 * What follows a page in reading order: a lesson, then each of its exercises, then the next
 * lesson. Undefined at the end of the course.
 */
export function upNext(
  course: Outline,
  lessonId: string,
  taskName?: string,
): Visit | undefined {
  const tasks = course.lessons[position(course, lessonId)]?.tasks ?? [];
  const task =
    tasks[taskName ? tasks.findIndex((t) => t.name === taskName) + 1 : 0];
  if (task) return { task, lessonId };
  const after = course.lessons[position(course, lessonId) + 1];
  return after ? { lesson: after } : undefined;
}

/**
 * What comes before a page in reading order: the exercise before it, else its own lesson. A
 * lesson follows the last exercise of the lesson before it. Undefined on the first lesson.
 */
export function previous(
  course: Outline,
  lessonId: string,
  taskName?: string,
): Visit | undefined {
  const here = course.lessons[position(course, lessonId)];
  if (taskName && here) {
    const i = here.tasks.findIndex((item) => item.name === taskName);
    return i > 0 ? { task: here.tasks[i - 1]!, lessonId } : { lesson: here };
  }
  const before = course.lessons[position(course, lessonId) - 1];
  if (!before) return undefined;
  const last = before.tasks.at(-1);
  return last ? { task: last, lessonId: before.id } : { lesson: before };
}
