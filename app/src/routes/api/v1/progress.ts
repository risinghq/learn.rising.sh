// The signed-in learner's solved exercises in one course: GET /api/v1/progress?course=<slug>.
import type { APIHandler } from "filesystem-routing/api";
import { sessionOf } from "../../../server/auth";
import { solvedIn } from "../../../server/progress";

export const GET: APIHandler = async ({ request }) => {
  const session = await sessionOf(request.headers);
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });
  const course = new URL(request.url).searchParams.get("course");
  if (!course)
    return Response.json({ error: "expected ?course=" }, { status: 400 });
  return Response.json(await solvedIn(session.user.id, course), {
    headers: { "cache-control": "private, no-store" },
  });
};
