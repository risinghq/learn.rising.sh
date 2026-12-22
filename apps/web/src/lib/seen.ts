import { createEffect, createMemo, createSignal } from "solid-js";
import { lesson, type LessonRef, type Outline, type TaskRef } from "./course";
import { readJson, write } from "./preferences";

/** A lesson added whole, or one exercise added to a lesson the learner had seen. */
export type Addition = { lesson: LessonRef; task?: TaskRef };

const key = (slug: string) => `rising-seen:${slug}`;

function names(item: LessonRef): string[] {
  return [
    `lesson:${item.id}`,
    ...item.tasks.map((task) => `exercise:${task.name}`),
  ];
}

const everything = (course: Outline) => course.lessons.flatMap(names);

export function additions(
  course: Outline,
  seen: ReadonlySet<string>,
): Addition[] {
  return course.lessons.flatMap((item): Addition[] => {
    if (!seen.has(`lesson:${item.id}`)) return [{ lesson: item }];
    return item.tasks
      .filter((task) => !seen.has(`exercise:${task.name}`))
      .map((task) => ({ lesson: item, task }));
  });
}

function stored(value: unknown): Set<string> | undefined {
  return Array.isArray(value)
    ? new Set(value.filter((name) => typeof name === "string"))
    : undefined;
}

/**
 * What this device has seen of a course. A first visit sees everything, so only content added
 * later is new; opening a lesson sees it and its exercises.
 */
export function useSeen(course: () => Outline, here: () => string) {
  const [seen, setSeen] = createSignal<ReadonlySet<string>>();
  const remember = (slug: string, next: ReadonlySet<string>) => {
    setSeen(next);
    write(key(slug), JSON.stringify([...next]));
  };
  createEffect(course, (outline) => {
    const found = stored(readJson(key(outline.slug)));
    if (found) setSeen(found);
    else remember(outline.slug, new Set(everything(outline)));
  });
  createEffect(
    () => {
      const known = seen();
      const item = lesson(course(), here());
      if (!known || !item) return undefined;
      const next = new Set([...known, ...names(item)]);
      return next.size > known.size ? { slug: course().slug, next } : undefined;
    },
    (update) => {
      if (update) remember(update.slug, update.next);
    },
  );
  return {
    additions: createMemo(() => {
      const known = seen();
      return known ? additions(course(), known) : [];
    }),
    dismiss: () =>
      remember(
        course().slug,
        new Set([...(seen() ?? []), ...everything(course())]),
      ),
  };
}
