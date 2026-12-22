import { exerciseHref, lessonHref } from "./addresses";
import type { LessonRef, Outline } from "./types";

/**
 * Something in a course, by its own name. An exercise, a section and a question keep their
 * names when they move, so `lesson` is only where it was when the place was written down.
 */
export type Place = {
  lesson: string;
  exercise?: string;
  section?: string;
  question?: string;
};

function holds(item: LessonRef, place: Place): boolean {
  const { exercise, section, question } = place;
  if (exercise) return item.tasks.some((task) => task.name === exercise);
  if (section) return item.sections.includes(section);
  if (question) return item.questions.includes(question);
  return item.id === place.lesson;
}

/**
 * The lesson that holds `place` now. Lessons share section titles such as "Going further", so
 * the lesson the place names comes first, and a name two other lessons hold settles nothing.
 */
export function home(course: Pick<Outline, "lessons">, place: Place): string {
  const [found, another] = course.lessons.filter((item) => holds(item, place));
  return found && !another ? found.id : place.lesson;
}

export function placeHref(slug: string, place: Place): string {
  if (place.exercise) return exerciseHref(slug, place.lesson, place.exercise);
  const page = lessonHref(slug, place.lesson);
  return place.section ? `${page}#${place.section}` : page;
}
