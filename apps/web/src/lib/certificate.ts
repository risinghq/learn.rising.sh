import { query } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { sessionOf } from "../server/auth";
import { liveOutline } from "../server/courses";
import { solvedIn } from "../server/progress";
import { tally } from "./progress";

export type Certificate =
  | { state: "signed-out" }
  | { state: "incomplete"; done: number; total: number }
  | { state: "earned"; name: string; finished: string };

const DAY = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** A learner earns the certificate when every step of the course is done. It is the same on every visit: the date is the last solve. */
export const getCertificate = query(
  async (slug: string): Promise<Certificate | null> => {
    "use server";
    const headers = getRequestEvent()?.request.headers ?? new Headers();
    const [session, course] = await Promise.all([
      sessionOf(headers),
      liveOutline(slug),
    ]);
    if (!course) return null;
    if (!session) return { state: "signed-out" };
    const rows = await solvedIn(session.user.id, slug);
    const { done, total } = tally(course, new Set(rows.map((r) => r.exercise)));
    if (total === 0 || done < total)
      return { state: "incomplete", done, total };
    const last = rows.reduce((a, r) => (r.solvedAt > a ? r.solvedAt : a), "");
    return {
      state: "earned",
      name: session.user.name || session.user.email,
      finished: DAY.format(new Date(last)),
    };
  },
  "certificate",
);

export function certificateHref(slug: string): string {
  return `/${slug}/certificate`;
}
