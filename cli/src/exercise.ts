// Working on one exercise: creating its directory, printing its task, checking the work.

import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { exerciseDir, names, ref, type Course } from "./course";
import { Fail } from "./fail";
import { graderFor, show } from "./graders";
import { say } from "./messages";
import { nextUnsolved, record, solved } from "./progress";
import { warnRequires } from "./tools";

/** Where an exercise's directory is, in its workspace. */
export type Place = { course: Course; name: string; target: string };

function create(place: Place): void {
  const { course, name, target } = place;
  if (existsSync(target)) {
    throw new Fail(
      say(course.lang, "exists", { target, ref: ref(course, name) }),
    );
  }
  warnRequires(course);
  graderFor(course, name).create(course, name, target);
}

export function print(place: Place, file: "readme.md" | "hints.md"): void {
  console.log(
    readFileSync(join(exerciseDir(place.course, place.name), file), "utf8"),
  );
}

/** Create the exercise unless it exists, and print its task. */
export function start(place: Place): void {
  const created = !existsSync(place.target);
  if (created) create(place);
  print(place, "readme.md");
  const where = relative(process.cwd(), place.target) || ".";
  const lang = place.course.lang;
  console.log(
    say(lang, created ? "ready" : "started", { name: place.name, where }),
  );
  console.log(say(lang, "after"));
}

/** Grade the work; on a pass, record it. Returns the exit code. */
export async function check(place: Place): Promise<number> {
  const { course, name, target } = place;
  if (!existsSync(target) || !statSync(target).isDirectory()) {
    throw new Fail(
      say(course.lang, "missing", { target, ref: ref(course, name) }),
    );
  }
  warnRequires(course);
  const result = graderFor(course, name).grade(course, name, target);
  show(course, result);
  if (!result.passed) return 1;
  await record(course, name);
  if (nextUnsolved(course) !== undefined) console.log(say(course.lang, "next"));
  return 0;
}

export function reset(place: Place): void {
  const { course, name, target } = place;
  const cwd = process.cwd();
  const inside = cwd === target || cwd.startsWith(target + sep);
  rmSync(target, { recursive: true, force: true });
  create(place);
  console.log(say(course.lang, "again", { name, target }));
  if (inside) console.log(say(course.lang, "moved", { target }));
}

/** Every exercise by unit, a check mark on the solved ones. */
export function listing(course: Course): void {
  const done = solved(course);
  let unit = "";
  for (const exercise of course.exercises) {
    if (exercise.unit !== unit) {
      if (unit) console.log("");
      unit = exercise.unit;
      console.log(unit);
    }
    const mark = done.has(exercise.name) ? "✓" : " ";
    console.log(`  ${mark} ${exercise.id.padEnd(4)} ${exercise.title}`);
  }
  const count = say(course.lang, "count", {
    done: done.size,
    total: names(course).length,
  });
  console.log(`\n${count}`);
}
