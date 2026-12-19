import type { APIHandler } from "filesystem-routing/api";
import { readKey } from "../../../lib/course";
import { sessionOf } from "../../../server/session";
import { solvedIn } from "../../../server/progress";

export const GET: APIHandler = async ({ request }) => {
  const session = await sessionOf(request.headers);
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });
  const course = new URL(request.url).searchParams.get("course");
  if (!course)
    return Response.json({ error: "expected ?course=" }, { status: 400 });
  const exercises = (await solvedIn(session.user.id, course)).filter(
    (row) => !row.exercise.startsWith(readKey("")),
  );
  return Response.json(exercises, {
    headers: { "cache-control": "private, no-store" },
  });
};
