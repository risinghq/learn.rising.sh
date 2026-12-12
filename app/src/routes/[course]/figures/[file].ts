// A figure script of the course's live revision. Lesson HTML names figures without a revision,
// so this answers from the live one and caches briefly; the revision paths under /api/v1 cache
// forever.
import type { APIHandler } from "filesystem-routing/api";
import { card, revisionFile } from "../../../server/courses";

export const GET: APIHandler = async (event) => {
  const { course, file } = event.params as { course: string; file: string };
  const found = await card(course);
  if (!found || !/^[\w-]+\.js$/.test(file))
    return new Response("Not found", { status: 404 });
  const response = await revisionFile(
    course,
    found.revision,
    `figures/${file}`,
    "text/javascript; charset=utf-8",
  );
  response.headers.set("cache-control", "public, max-age=300");
  return response;
};
