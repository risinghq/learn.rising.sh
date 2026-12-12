// Working on one exercise: creating its directory, reading its task, grading the work. Nothing
// here prints; the commands and the app show the results.

import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { exerciseDir, ref, type Course } from "./course";
import { Fail } from "./fail";
import { graderFor, type Result } from "./graders";
import { say } from "./messages";
import { record } from "./progress";
import { warnRequires } from "./tools";

/** Where an exercise's directory is, in its workspace. */
export type Place = { course: Course; name: string; target: string };

/** Create the exercise's directory; returns what its setup printed. */
export async function create(place: Place): Promise<string> {
  const { course, name, target } = place;
  if (existsSync(target)) {
    throw new Fail(
      say(course.lang, "exists", { target, ref: ref(course, name) }),
    );
  }
  warnRequires(course);
  return graderFor(course, name).create(course, name, target);
}

/** Delete the learner's work and create the exercise again. */
export function recreate(place: Place): Promise<string> {
  rmSync(place.target, { recursive: true, force: true });
  return create(place);
}

export function text(place: Place, file: "readme.md" | "hints.md"): string {
  return readFileSync(
    join(exerciseDir(place.course, place.name), file),
    "utf8",
  );
}

/** Grade the work; on a pass, record it. */
export async function grade(place: Place): Promise<Result> {
  const { course, name, target } = place;
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    throw new Fail(
      say(course.lang, "missing", { target, ref: ref(course, name) }),
    );
  }
  warnRequires(course);
  const result = await graderFor(course, name).grade(course, name, target);
  if (result.passed) await record(course, name);
  return result;
}
