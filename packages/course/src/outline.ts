import { summary } from "./summary";
import type {
  Course,
  Exercise,
  Lesson,
  LessonRef,
  Outline,
  Step,
} from "./types";

export function exercise(step: Step): Exercise | undefined {
  return "exercise" in step ? step.exercise : undefined;
}

export function lessonRef(item: Lesson): LessonRef {
  return {
    id: item.id,
    title: item.title,
    summary: summary(item.steps),
    tasks: item.steps.flatMap((step) => {
      const found = exercise(step);
      return found ? [{ name: found.name, title: step.title }] : [];
    }),
  };
}

export function outline(course: Course): Outline {
  return {
    slug: course.slug,
    revision: course.revision,
    title: course.title,
    language: course.language,
    level: course.level,
    minutes: course.minutes,
    tagline: course.tagline,
    summary: course.summary,
    art: course.art,
    authors: course.authors,
    units: course.units,
    lessons: course.lessons.map(lessonRef),
  };
}
