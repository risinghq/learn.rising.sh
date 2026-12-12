// The pages' course reads. On the server each is a call into src/server/courses.ts; in the
// browser it becomes a fetch to the server function endpoint.
import { query } from "@solidjs/router";
import { cards, lessonOf, liveOutline } from "../server/courses";

export const getCards = query(async () => {
  "use server";
  return cards();
}, "cards");

export const getOutline = query(async (slug: string) => {
  "use server";
  return (await liveOutline(slug)) ?? null;
}, "outline");

export const getLesson = query(
  async (slug: string, rev: string, id: string) => {
    "use server";
    return (await lessonOf(slug, rev, id)) ?? null;
  },
  "lesson",
);
