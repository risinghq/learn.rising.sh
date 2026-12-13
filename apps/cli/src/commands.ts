import { existsSync } from "node:fs";
import { relative, sep } from "node:path";
import { names, type Course } from "./course";
import { create, grade, recreate, text, type Place } from "./exercise";
import { Fail } from "./fail";
import { summary, type Result } from "./graders";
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
  console.log(
    created
      ? `Ready. Go into ${place.name} and work there:\n  cd ${where}`
      : `You already started ${place.name}. Go in and continue:\n  cd ${where}`,
  );
  console.log(
    "Read the task again with `rising show` and check your work with `rising test`.",
  );
}

/** Grade the work and print the result. Returns the exit code. */
export async function check(place: Place): Promise<number> {
  const { course } = place;
  const result = await grade(place);
  console.log(summary(result).join("\n"));
  if (!result.passed) return 1;
  if (nextUnsolved(course) !== undefined)
    console.log("Run `rising next` for the next one.");
  return 0;
}

type Graded = Result & { course: string; revision: string; exercise: string };

/**
 * Grade the work and print one JSON object, the record docs/cli.md defines: what a runner reads.
 * A failure to grade, such as a missing file, is a result with its error, not a message.
 */
export async function checkJson(place: Place): Promise<number> {
  const { course, name } = place;
  let result: Result;
  try {
    result = await grade(place);
  } catch (error) {
    if (!(error instanceof Fail)) throw error;
    result = { passed: false, tests: [], stdout: "", error: error.message };
  }
  const record: Graded = {
    course: course.slug,
    revision: course.revision,
    exercise: name,
    passed: result.passed,
    tests: result.tests,
    stdout: result.stdout,
    error: result.error,
  };
  console.log(JSON.stringify(record));
  return result.passed ? 0 : 1;
}

export async function reset(place: Place): Promise<void> {
  const { name, target } = place;
  const cwd = process.cwd();
  const inside = cwd === target || cwd.startsWith(target + sep);
  printed(await recreate(place));
  console.log(`${name} created again in ${target}`);
  if (inside)
    console.log(
      `Your shell is still in the deleted directory. Go in again:\n  cd ${target}`,
    );
}

/** Check again each time the exercise's directory changes, until it passes. */
export async function watch(place: Place): Promise<number> {
  for (;;) {
    if ((await check(place)) === 0) return 0;
    console.log(
      `Watching ${place.name}. Save a file or run a command to check again. Ctrl+C stops.`,
    );
    // Taken after the check, so what the check itself writes does not count.
    const before = snapshot(place.target);
    while (snapshot(place.target) === before) await sleep(POLL_MS);
  }
}

/** Every exercise by unit, a check mark on the solved ones. */
export function listing(course: Course): void {
  const done = solved(course);
  const width = Math.max(...course.exercises.map((e) => e.name.length));
  let unit = "";
  for (const exercise of course.exercises) {
    if (exercise.unit !== unit) {
      if (unit) console.log("");
      unit = exercise.unit;
      console.log(unit);
    }
    const mark = done.has(exercise.name) ? "✓" : " ";
    console.log(`  ${mark} ${exercise.name.padEnd(width)} ${exercise.title}`);
  }
  console.log(`\n${done.size} of ${names(course).length} solved.`);
}
