import { fileUrl } from "@learn/course/layout";
import {
  exercise,
  type Exercise,
  type Lesson,
  type LessonRef,
  type Outline,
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
export { courseHref, exerciseHref, lessonHref } from "@learn/course/addresses";

export function artUrl(course: Outline, art: string): string {
  return fileUrl(course.slug, course.revision, `art/${art}.webp`);
}

export type Credit = { role: string; people: Outline["authors"] };

/** One credit per role, in the order the roles first appear in the manifest. */
export function credits(authors: Outline["authors"]): Credit[] {
  const found = new Map<string, Outline["authors"]>();
  for (const author of authors)
    found.set(author.role, [...(found.get(author.role) ?? []), author]);
  return [...found].map(([role, people]) => ({ role, people }));
}

/**
 * A lesson without exercises is complete when the learner marks it, stored as a progress row
 * under this name. Exercise names never hold a colon, so the two cannot meet.
 */
export function readKey(lessonId: string): string {
  return `read:${lessonId}`;
}

/** The page the reader is on. */
export type Here = {
  lesson: LessonRef;
  exercise?: string;
};

export function lesson(course: Outline, id: string): LessonRef | undefined {
  return course.lessons.find((item) => item.id === id);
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

export { previous, upNext } from "@learn/course/order";
export type { Visit } from "@learn/course/order";
