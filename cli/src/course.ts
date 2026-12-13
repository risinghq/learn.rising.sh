// A course as `rising` reads it: one revision's folder, unpacked from its archive, and the
// course.json inside it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Course as Compiled } from "@learn/course/types";
import { Fail } from "./fail";
import { say } from "./messages";

type Manifest = Pick<
  Compiled,
  | "slug"
  | "revision"
  | "title"
  | "language"
  | "exercises"
  | "requires"
  | "runtime"
>;

export type Course = Manifest & { folder: string };

export function load(folder: string): Course {
  const data = JSON.parse(
    readFileSync(join(folder, "course.json"), "utf8"),
  ) as Manifest;
  return {
    slug: data.slug,
    revision: data.revision,
    title: data.title,
    language: data.language,
    exercises: data.exercises,
    requires: data.requires,
    runtime: data.runtime,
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

export function find(course: Course, name: string): string {
  if (course.exercises.some((exercise) => exercise.name === name)) return name;
  throw new Fail(
    say("unknown", { ref: ref(course, name), course: course.slug }),
  );
}
