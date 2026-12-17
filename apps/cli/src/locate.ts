import { join } from "node:path";
import { find, type Course } from "./course";
import type { Place } from "./exercise";
import { Fail } from "./fail";
import { open } from "./store";
import { around, exerciseAt, placeFor, type Workspace } from "./workspace";

export type Opened = { course: Course; workspace: Workspace };

const OUTSIDE =
  "You are not inside an exercise. Go into its directory or name it.";
const PICK = "Name a course. `rising list` shows them.";

/** The course at its workspace's revision, or at the live revision for a new workspace. */
export async function openCourse(slug: string, from: string): Promise<Opened> {
  const workspace = placeFor(slug, from);
  const course = await open(slug, workspace.revision || undefined);
  return { course, workspace };
}

/** The named course, or the course of the workspace around `from`. */
export function openHere(
  slug: string | undefined,
  from: string,
): Promise<Opened> {
  if (slug !== undefined) return openCourse(slug, from);
  const workspace = around(from);
  if (!workspace) throw new Fail(PICK);
  return openCourse(workspace.course, from);
}

export function placeIn({ course, workspace }: Opened, name: string): Place {
  return { course, workspace, name, target: join(workspace.root, name) };
}

/** `ref` is `course/exercise`; without it, the exercise `from` is inside. */
export async function locate(
  ref: string | undefined,
  from: string,
): Promise<Place> {
  if (ref === undefined) return here(from);
  const slash = ref.indexOf("/");
  if (slash < 1 || slash === ref.length - 1) {
    throw new Fail(`${ref}: use course/exercise, such as git/three-places.`);
  }
  const opened = await openCourse(ref.slice(0, slash), from);
  return placeIn(opened, find(opened.course, ref.slice(slash + 1)));
}

async function here(from: string): Promise<Place> {
  const workspace = around(from);
  const name = workspace ? exerciseAt(workspace, from) : undefined;
  if (!workspace || name === undefined) throw new Fail(OUTSIDE);
  const course = await open(workspace.course, workspace.revision || undefined);
  if (!course.exercises.some((exercise) => exercise.name === name)) {
    throw new Fail(OUTSIDE);
  }
  return placeIn({ course, workspace }, name);
}
