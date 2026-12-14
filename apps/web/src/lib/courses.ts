import { query } from "@solidjs/router";
import { cards, lessonOf, liveOutline, searchIndex } from "../server/courses";

export const getCards = query(async () => {
  "use server";
  return cards();
}, "cards");

export const getSearchIndex = query(async () => {
  "use server";
  return searchIndex();
}, "search");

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
