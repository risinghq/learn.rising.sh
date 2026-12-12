// The signed-in learner's solved exercises for the public pages. The session cookie comes from
// signing in on /device during `rising login`, so a learner who never signed in sees no status.
import { query, revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { sessionOf } from "../server/auth";
import { solvedIn } from "../server/progress";

/** The exercise names the learner solved in one course, or null when nobody is signed in. */
export const getSolved = query(
  async (course: string): Promise<string[] | null> => {
    "use server";
    const headers = getRequestEvent()?.request.headers ?? new Headers();
    const session = await sessionOf(headers);
    if (!session) return null;
    return (await solvedIn(session.user.id, course)).map((row) => row.exercise);
  },
  "solved",
);

/** Fetches the learner's solved exercises again, for a solve that came from the terminal. */
export function refreshSolved(course: string): void {
  revalidate(getSolved.keyFor(course), true);
}
