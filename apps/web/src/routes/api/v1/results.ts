import { isName } from "@learn/course/layout";
import type { APIHandler } from "filesystem-routing/api";
import { sessionOf } from "../../../server/session";
import { hasExercise } from "../../../server/courses";
import { refuseResult } from "../../../server/limits";
import { recordSolve } from "../../../server/progress";

export const POST: APIHandler = async ({ request }) => {
  const session = await sessionOf(request.headers);
  if (!session)
    return Response.json({ error: "unauthorized" }, { status: 401 });
  const refused = await refuseResult(session.user.id);
  if (refused) return refused;
  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const { course, exercise, revision } = body ?? {};
  if (!isName(course) || !isName(exercise) || !isName(revision))
    return Response.json(
      { error: "expected course, exercise and revision" },
      { status: 400 },
    );
  if (!(await hasExercise(course, revision, exercise)))
    return Response.json(
      { error: "no such exercise in that revision" },
      { status: 404 },
    );
  const first = await recordSolve(session.user.id, {
    course,
    exercise,
    revision,
  });
  return Response.json({ first }, { status: first ? 201 : 200 });
};
