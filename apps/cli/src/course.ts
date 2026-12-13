import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK_FORMAT, PACK_MANIFEST } from "@learn/course/layout";
import { INSTALL_COMMAND } from "@learn/course/site";
import type { Pack, PackExercise } from "@learn/course/types";
import { Fail } from "./fail";

export type Course = Pack & { folder: string };

function readable(pack: Pack): Pack {
  if (pack.format === PACK_FORMAT) return pack;
  if (pack.format > PACK_FORMAT)
    throw new Fail(
      `${pack.slug} needs a newer rising. Update it, then try again:\n  ${INSTALL_COMMAND}`,
    );
  throw new Fail(
    `The copy of ${pack.slug} on this machine is older than this rising. Connect to the internet and try again; rising downloads the current one.`,
  );
}

export function load(folder: string): Course {
  const pack = readable(
    JSON.parse(readFileSync(join(folder, PACK_MANIFEST), "utf8")) as Pack,
  );
  return {
    format: pack.format,
    slug: pack.slug,
    revision: pack.revision,
    title: pack.title,
    language: pack.language,
    exercises: pack.exercises,
    requires: pack.requires,
    runtime: pack.runtime,
    folder,
  };
}

export function exerciseDir(course: Course, name: string): string {
  return join(course.folder, "exercises", name);
}

export function names(course: Course): string[] {
  return course.exercises.map((exercise) => exercise.name);
}

export function ref(course: Course, name: string): string {
  return `${course.slug}/${name}`;
}

export function exerciseOf(course: Course, name: string): PackExercise {
  const found = course.exercises.find((exercise) => exercise.name === name);
  if (found) return found;
  throw new Fail(
    `There is no exercise ${ref(course, name)}. Run: rising list ${course.slug}`,
  );
}

export function find(course: Course, name: string): string {
  return exerciseOf(course, name).name;
}
