import { existsSync, rmSync, statSync } from "node:fs";
import { exerciseOf, ref, type Course } from "./course";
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

export type Sheet = "task" | "hints";

/** Markdown for the terminal to render. */
export function text(place: Place, sheet: Sheet): string {
  const item = exerciseOf(place.course, place.name);
  if (sheet === "task") return `# ${item.title}\n\n${item.task}`;
  if (item.hints.length === 0) return "This exercise has no hints.";
  return item.hints
    .map((hint, at) => `${at + 1}. ${hint.replaceAll("\n", "\n   ")}`)
    .join("\n");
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
