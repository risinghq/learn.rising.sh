import { query, revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import {
  action,
  createMemo,
  createOptimistic,
  onSettled,
  type Accessor,
} from "solid-js";
import {
  lesson,
  readKey,
  type LessonRef,
  type Outline,
  type TaskRef,
} from "./course";
import { sessionOf } from "../server/session";
import { cards, liveOutline } from "../server/courses";
import {
  forgetSolve,
  recordSolve,
  solvedByCourse,
  solvedIn,
} from "../server/progress";

export type Progress = {
  solved: Accessor<ReadonlySet<string>>;
  refresh: () => void;
  /** Marks a lesson without exercises complete, or takes the mark back. */
  read: (lessonId: string, done: boolean) => Promise<void>;
};

/** Null when nobody is signed in. */
const getSolved = query(async (course: string): Promise<string[] | null> => {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return null;
  return (await solvedIn(session.user.id, course)).map((row) => row.exercise);
}, "solved");

/** Only a lesson without exercises takes a mark; any other request changes nothing. */
async function setRead(
  course: string,
  lessonId: string,
  done: boolean,
): Promise<void> {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session) return;
  const outline = await liveOutline(course);
  const found = outline && lesson(outline, lessonId);
  if (!outline || !found || found.tasks.length > 0) return;
  if (done)
    await recordSolve(session.user.id, {
      course,
      exercise: readKey(lessonId),
      revision: outline.revision,
    });
  else await forgetSolve(session.user.id, course, readKey(lessonId));
}

/**
 * Undefined when nobody is signed in. A solve arrives from the terminal, so the page asks
 * again whenever the learner comes back to the tab.
 */
export function accountProgress(
  slug: Accessor<string>,
): Accessor<Progress | undefined> {
  const names = createMemo(() => getSolved(slug()));
  const [marked, setMarked] = createOptimistic<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  const solved = createMemo<ReadonlySet<string>>(() => {
    const set = new Set(names() ?? []);
    for (const [key, done] of marked()) {
      if (done) set.add(key);
      else set.delete(key);
    }
    return set;
  });
  const refresh = () => revalidate(getSolved.keyFor(slug()), true);
  const read = action(function* (lessonId: string, done: boolean) {
    setMarked((current) => new Map(current).set(readKey(lessonId), done));
    yield setRead(slug(), lessonId, done);
    yield refresh();
  });
  const progress: Progress = { solved, refresh, read };
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh();
  };
  onSettled(() => {
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  });
  return () => (names() ? progress : undefined);
}

/** Where a learner stands in one course, as the catalog shows it. */
export type Standing = {
  percent: number;
  done: number;
  next: { lesson: string; task: string; title: string } | null;
};

/** Null when nobody is signed in; otherwise one entry per live course. */
export const getStandings = query(
  async (): Promise<Record<string, Standing> | null> => {
    "use server";
    const headers = getRequestEvent()?.request.headers ?? new Headers();
    const session = await sessionOf(headers);
    if (!session) return null;
    const solved = await solvedByCourse(session.user.id);
    const entries = await Promise.all(
      (await cards()).map(async (card) => {
        const course = await liveOutline(card.slug);
        if (!course) return [];
        const mine = solved.get(card.slug) ?? new Set<string>();
        const { percent, done } = tally(course, mine);
        const spot = nextUnsolved(course, mine);
        const next = spot
          ? {
              lesson: spot.lesson.id,
              task: spot.task.name,
              title: spot.task.title,
            }
          : null;
        return [[card.slug, { percent, done, next }] as const];
      }),
    );
    return Object.fromEntries(entries.flat());
  },
  "standings",
);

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
  item: LessonRef,
  solved: ReadonlySet<string>,
): boolean {
  return item.tasks.length > 0
    ? item.tasks.every((task) => solved.has(task.name))
    : solved.has(readKey(item.id));
}

type Item = Outline["lessons"][number];

export function tallyLessons(
  items: readonly Item[],
  solved: ReadonlySet<string>,
): { done: number; total: number; percent: number } {
  const steps = items.flatMap((item) =>
    item.tasks.length > 0
      ? item.tasks.map((task) => task.name)
      : [readKey(item.id)],
  );
  const done = steps.filter((name) => solved.has(name)).length;
  const total = steps.length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

export function tally(
  course: Outline,
  solved: ReadonlySet<string>,
): { done: number; total: number; percent: number; exercises: number } {
  const exercises = course.lessons.reduce(
    (sum, item) => sum + item.tasks.length,
    0,
  );
  return { ...tallyLessons(course.lessons, solved), exercises };
}
