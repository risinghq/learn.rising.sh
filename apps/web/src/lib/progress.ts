import { query, revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { sessionOf } from "../server/auth";
import { solvedIn } from "../server/progress";

/** Null when nobody is signed in. */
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

export function refreshSolved(course: string): void {
  revalidate(getSolved.keyFor(course), true);
}
