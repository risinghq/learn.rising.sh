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

/** The exercise name without its id, as in "bell-distinto" for "1.1-bell-distinto". */
export function shortName(item: Exercise): string {
  return item.name.startsWith(`${item.id}-`)
    ? item.name.slice(item.id.length + 1)
    : item.name;
}

/** A step with no title is named by its exercise's short name. */
export function taskTitle(step: Step, item: Exercise): string {
  return step.title || shortName(item);
}

export function lessonRef(item: Lesson): LessonRef {
  return {
    id: item.id,
    title: item.title,
    tasks: item.steps.flatMap((step) => {
      const found = exercise(step);
      return found
        ? [{ name: found.name, id: found.id, title: taskTitle(step, found) }]
        : [];
    }),
  };
}

export function outline(course: Course): Outline {
  const {
    lessons,
    figures: _figures,
    exercises: _exercises,
    requires: _requires,
    runtime: _runtime,
    ...rest
  } = course;
  return { ...rest, lessons: lessons.map(lessonRef) };
}
