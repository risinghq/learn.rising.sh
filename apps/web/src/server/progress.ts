import { env } from "cloudflare:workers";

export type Solve = { course: string; exercise: string; revision: string };

/** Records a solve. True when it is the learner's first solve of that exercise. */
export async function recordSolve(
  userId: string,
  solve: Solve,
): Promise<boolean> {
  const result = await env.DB.prepare(
    `insert into progress ("userId", course, exercise, revision, "solvedAt")
     values (?, ?, ?, ?, ?) on conflict do nothing`,
  )
    .bind(
      userId,
      solve.course,
      solve.exercise,
      solve.revision,
      new Date().toISOString(),
    )
    .run();
  return result.meta.changes > 0;
}

export async function forgetSolve(
  userId: string,
  course: string,
  exercise: string,
): Promise<void> {
  await env.DB.prepare(
    `delete from progress where "userId" = ? and course = ? and exercise = ?`,
  )
    .bind(userId, course, exercise)
    .run();
}

export type Solved = { exercise: string; revision: string; solvedAt: string };

/** Every exercise the learner solved, keyed by course. */
export async function solvedByCourse(
  userId: string,
): Promise<Map<string, Set<string>>> {
  const { results } = await env.DB.prepare(
    `select course, exercise from progress where "userId" = ?`,
  )
    .bind(userId)
    .all<{ course: string; exercise: string }>();
  const byCourse = new Map<string, Set<string>>();
  for (const row of results) {
    const solved = byCourse.get(row.course) ?? new Set<string>();
    solved.add(row.exercise);
    byCourse.set(row.course, solved);
  }
  return byCourse;
}

export type Activity = {
  /** Exercises only: a lesson marked read does not count. */
  exercises: number;
  /** Distinct UTC days with a solve. */
  days: number;
  /** The first solve, or null before any. */
  since: string | null;
};

export async function activityOf(userId: string): Promise<Activity> {
  const row = await env.DB.prepare(
    `select count(*) as exercises, count(distinct substr("solvedAt", 1, 10)) as days,
            min("solvedAt") as since
     from progress where "userId" = ? and exercise not like 'read:%'`,
  )
    .bind(userId)
    .first<Activity>();
  return row ?? { exercises: 0, days: 0, since: null };
}

/** The exercises the learner solved in one course, oldest first. */
export async function solvedIn(
  userId: string,
  course: string,
): Promise<Solved[]> {
  const { results } = await env.DB.prepare(
    `select exercise, revision, "solvedAt" from progress
     where "userId" = ? and course = ? order by "solvedAt"`,
  )
    .bind(userId, course)
    .all<Solved>();
  return results;
}
