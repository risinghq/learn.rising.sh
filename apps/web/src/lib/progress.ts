import { query, revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { createMemo, onSettled, type Accessor } from "solid-js";
import type { LessonRef, Outline, TaskRef } from "../course";
import { sessionOf } from "../server/auth";
import { solvedIn } from "../server/progress";

export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
  refresh: () => void;
};

/** Null when nobody is signed in. */
const getSolved = query(async (course: string): Promise<string[] | null> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return null;
  return (await solvedIn(session.user.id, course)).map((row) => row.exercise);
}, "solved");

/**
 * Undefined when nobody is signed in. A solve arrives from the terminal, so the page asks
 * again whenever the learner comes back to the tab.
 */
export function accountProgress(
  slug: Accessor<string>,
): Accessor<Progress | undefined> {
  const names = createMemo(() => getSolved(slug()));
  const solved = createMemo<ReadonlySet<string>>(() => new Set(names() ?? []));
  const refresh = () => revalidate(getSolved.keyFor(slug()), true);
  const progress: Progress = { solved, refresh };
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh();
  };
  onSettled(() => {
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  });
  return () => (names() ? progress : undefined);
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

export function finished(
  lesson: LessonRef,
  solved: ReadonlySet<string>,
): boolean {
  return (
    lesson.tasks.length > 0 &&
    lesson.tasks.every((task) => solved.has(task.name))
  );
}

export function tally(
  course: Outline,
  solved: ReadonlySet<string>,
): { done: number; total: number; percent: number } {
  const tasks = course.lessons.flatMap((item) => item.tasks);
  const done = tasks.filter((task) => solved.has(task.name)).length;
  const total = tasks.length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}
