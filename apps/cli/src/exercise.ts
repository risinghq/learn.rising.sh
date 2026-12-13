import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { exerciseDir, ref, type Course } from "./course";
import { Fail } from "./fail";
import { languageOf } from "./languages";
import type { Result } from "./result";
import { record } from "./progress";
import { warnRequires } from "./tools";
import { save, type Workspace } from "./workspace";

export type Place = {
  course: Course;
  workspace: Workspace;
  name: string;
  target: string;
};

/** Returns what the exercise's setup printed. A new workspace keeps the revision it was made from. */
export async function create(place: Place): Promise<string> {
  const { course, workspace, name, target } = place;
  if (existsSync(target)) {
    throw new Fail(
      `${target} already exists. Run \`rising reset ${ref(course, name)}\` to start over.`,
    );
  }
  warnRequires(course);
  if (workspace.revision !== course.revision) {
    workspace.revision = course.revision;
    save(workspace);
  }
  return languageOf(course).create(course, name, target);
}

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

/** A pass is also recorded as solved. */
export async function grade(place: Place): Promise<Result> {
  const { course, name, target } = place;
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    throw new Fail(
      `${target} does not exist. First run: rising pull ${ref(course, name)}`,
    );
  }
  warnRequires(course);
  const result = await languageOf(course).grade(course, name, target);
  if (result.passed) await record(course, name);
  return result;
}
