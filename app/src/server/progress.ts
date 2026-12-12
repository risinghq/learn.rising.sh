// A learner's solved exercises, in the `progress` table of migrations/0002_progress.sql. A row is
// written once, on the first solve; a later solve of the same exercise keeps the first row.
import { env } from "cloudflare:workers";

export type Solve = {
  course: string;
  exercise: string;
  revision: string;
  source: "local" | "runner";
};

/** Records a solve. True when it is the learner's first solve of that exercise. */
export async function recordSolve(
  userId: string,
  solve: Solve,
): Promise<boolean> {
  const result = await env.DB.prepare(
    `insert into progress ("userId", course, exercise, revision, source, "solvedAt")
     values (?, ?, ?, ?, ?, ?) on conflict do nothing`,
  )
    .bind(
      userId,
      solve.course,
      solve.exercise,
      solve.revision,
      solve.source,
      new Date().toISOString(),
    )
    .run();
  return result.meta.changes > 0;
}

export type Solved = { exercise: string; revision: string; solvedAt: string };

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
