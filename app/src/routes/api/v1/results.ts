// A solve reported by `rising` after an exercise's check passed on the learner's machine. The
// terminal signs it with the bearer token of the device flow. The check ran locally, so the
// row's source is "local"; a runner-verified solve will write "runner".
import type { APIHandler } from "filesystem-routing/api";
import { sessionOf } from "../../../server/auth";
import { hasExercise } from "../../../server/courses";
import { refuseResult } from "../../../server/limits";
import { recordSolve } from "../../../server/progress";

const NAME = /^[\w.-]{1,100}$/;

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
  if (
    typeof course !== "string" ||
    typeof exercise !== "string" ||
    typeof revision !== "string" ||
    ![course, exercise, revision].every((value) => NAME.test(value))
  )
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
    source: "local",
  });
  return Response.json({ first }, { status: first ? 201 : 200 });
};
