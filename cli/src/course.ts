// A course as `rising` reads it: the folder of one revision, unpacked from its archive, and the
// course.json inside it. docs/exercises.md defines what an exercise folder holds.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Course as Compiled } from "@learn/course/types";
import { Fail } from "./fail";
import { say } from "./messages";

type Manifest = Pick<
  Compiled,
  "slug" | "revision" | "title" | "lang" | "exercises" | "requires" | "runtime"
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
    lang: data.lang,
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

/** What a learner types for an exercise: "git/1.3". */
export function ref(course: Course, name: string): string {
  const found = course.exercises.find((exercise) => exercise.name === name);
  return `${course.slug}/${found ? found.id : name}`;
}

/** The exercise "1.3", "3", "03" or its full name names. */
export function resolve(course: Course, wanted: string): string {
  const padded = /^\d+$/.test(wanted) ? wanted.padStart(2, "0") : wanted;
  const found = course.exercises.find(
    (exercise) => exercise.name === padded || exercise.id === padded,
  );
  if (found) return found.name;
  throw new Fail(
    say(course.lang, "unknown", {
      ref: `${course.slug}/${wanted}`,
      course: course.slug,
    }),
  );
}
