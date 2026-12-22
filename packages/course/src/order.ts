import type { LessonRef, Outline, TaskRef } from "./types";

/** A lesson, at one of its sections when `section` is set, or an exercise's own page. */
export type Visit =
  | { task: TaskRef; lessonId: string }
  | { lesson: LessonRef; section?: string };

function position(course: Outline, id: string): number {
  return course.lessons.findIndex((item) => item.id === id);
}

/**
 * What follows a page in reading order. A lesson holds its exercises, so the next lesson
 * follows it. An exercise's own page leads to the next exercise of its section, then back into
 * the lesson at the section after it. Undefined at the end of the course.
 */
export function upNext(
  course: Outline,
  lessonId: string,
  taskName?: string,
): Visit | undefined {
  const at = position(course, lessonId);
  const here = course.lessons[at];
  const i = here?.tasks.findIndex((item) => item.name === taskName) ?? -1;
  const task = here?.tasks[i];
  if (here && task) {
    const beside = here.tasks[i + 1];
    if (beside && beside.section === task.section)
      return { task: beside, lessonId };
    const section =
      here.sections[task.section ? here.sections.indexOf(task.section) + 1 : 0];
    if (section) return { lesson: here, section };
  }
  const after = course.lessons[at + 1];
  return after && { lesson: after };
}

/**
 * What comes before a page: for an exercise, the section that teaches it; for a lesson, the
 * lesson before it. Undefined on the first lesson.
 */
export function previous(
  course: Outline,
  lessonId: string,
  taskName?: string,
): Visit | undefined {
  const at = position(course, lessonId);
  const here = course.lessons[at];
  const task = here?.tasks.find((item) => item.name === taskName);
  if (here && task) return { lesson: here, section: task.section };
  const before = course.lessons[at - 1];
  return before && { lesson: before };
}
