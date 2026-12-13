import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK_MANIFEST } from "@learn/course/layout";
import type { Pack, PackExercise } from "@learn/course/types";
import { Fail } from "./fail";

export type Course = Pack & { folder: string };

export function load(folder: string): Course {
  const pack = JSON.parse(
    readFileSync(join(folder, PACK_MANIFEST), "utf8"),
  ) as Pack;
  return {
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
