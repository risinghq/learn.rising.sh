// What the verbs print for one exercise or course. The app shows the same core results on its
// own screen.

import { existsSync } from "node:fs";
import { relative, sep } from "node:path";
import { names, type Course } from "./course";
import { create, grade, recreate, text, type Place } from "./exercise";
import { summary } from "./graders";
import { say } from "./messages";
import { nextUnsolved, solved } from "./progress";
import { POLL_MS, sleep, snapshot } from "./watch";

function printed(output: string): void {
  if (output) process.stdout.write(output);
}

export function print(place: Place, file: "readme.md" | "hints.md"): void {
  console.log(text(place, file));
}

/** Create the exercise unless it exists, and print its task. */
export async function start(place: Place): Promise<void> {
  const created = !existsSync(place.target);
  if (created) printed(await create(place));
  print(place, "readme.md");
  const where = relative(process.cwd(), place.target) || ".";
  const lang = place.course.lang;
  console.log(
    say(lang, created ? "ready" : "started", { name: place.name, where }),
  );
  console.log(say(lang, "after"));
}

/** Grade the work and print the result. Returns the exit code. */
export async function check(place: Place): Promise<number> {
  const { course } = place;
  const result = await grade(place);
  console.log(summary(course, result).join("\n"));
  if (!result.passed) return 1;
  if (nextUnsolved(course) !== undefined) console.log(say(course.lang, "next"));
  return 0;
}

export async function reset(place: Place): Promise<void> {
  const { course, name, target } = place;
  const cwd = process.cwd();
  const inside = cwd === target || cwd.startsWith(target + sep);
  printed(await recreate(place));
  console.log(say(course.lang, "again", { name, target }));
  if (inside) console.log(say(course.lang, "moved", { target }));
}

/** Check again each time the exercise's directory changes, until it passes. */
export async function watch(place: Place): Promise<number> {
  for (;;) {
    if ((await check(place)) === 0) return 0;
    console.log(say(place.course.lang, "watching", { name: place.name }));
    // Taken after the check, so what the check itself writes does not count.
    const before = snapshot(place.target);
    while (snapshot(place.target) === before) await sleep(POLL_MS);
  }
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
