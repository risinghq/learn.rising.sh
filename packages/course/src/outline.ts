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

export function taskTitle(step: Step, item: Exercise): string {
  return step.title || item.name;
}

export function lessonRef(item: Lesson): LessonRef {
  return {
    id: item.id,
    title: item.title,
    tasks: item.steps.flatMap((step) => {
      const found = exercise(step);
      return found ? [{ name: found.name, title: taskTitle(step, found) }] : [];
    }),
  };
}

export function outline(course: Course): Outline {
  return {
    slug: course.slug,
    revision: course.revision,
    title: course.title,
    language: course.language,
    tagline: course.tagline,
    summary: course.summary,
    units: course.units,
    lessons: course.lessons.map(lessonRef),
  };
}
