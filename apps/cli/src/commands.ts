import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, sep } from "node:path";
import { reportHref } from "@learn/course/report";
import { names, ref, type Course } from "./course";
import {
  create,
  grade,
  recreate,
  text,
  type Place,
  type Sheet,
} from "./exercise";
import { Fail } from "./fail";
import { languageOf } from "./languages";
import { openHere, placeIn } from "./locate";
import { nextUnsolved, solved } from "./progress";
import { summary } from "./result";
import { environment } from "./run";
import { VERSION } from "./site";
import { catalog, latest, localCourses, open } from "./store";
import { POLL_MS, sleep, snapshot } from "./watch";
import { around, save } from "./workspace";

function printed(output: string): void {
  if (output) process.stdout.write(output);
}

export function print(place: Place, sheet: Sheet): void {
  console.log(text(place, sheet));
}

export async function start(place: Place, cwd: string): Promise<void> {
  const created = !existsSync(place.target);
  if (created) printed(await create(place));
  print(place, "task");
  const where = relative(cwd, place.target) || ".";
  console.log(
    created
      ? `Ready. Go into ${place.name} and work there:\n  cd ${where}`
      : `You already started ${place.name}. Go in and continue:\n  cd ${where}`,
  );
  console.log(
    "Read the task again with `rising show` and check your work with `rising test`.",
  );
}

export async function test(place: Place, json: boolean): Promise<number> {
  if (json) {
    const result = await grade(place);
    console.log(JSON.stringify(result));
    return result.passed ? 0 : 1;
  }
  const code = await check(place);
  if (code !== 0)
    console.log(
      "If you think the exercise is wrong, run `rising report` to tell us.",
    );
  return code;
}

/** What the check says is not right now, without the learner's files or output. */
async function failures(place: Place): Promise<string[]> {
  if (!existsSync(place.target)) return [];
  try {
    const { tests, error } = await grade(place);
    const failed = tests.filter((one) => !one.passed).map((one) => one.name);
    return error ? [...failed, error] : failed;
  } catch (error) {
    if (error instanceof Fail) return [error.message];
    throw error;
  }
}

export async function report(place: Place): Promise<void> {
  const { course, name } = place;
  const failed = await failures(place);
  const href = reportHref({
    subject: ref(course, name),
    revision: course.revision,
    setting: `rising ${VERSION} on ${process.platform} ${process.arch}`,
    failed: failed.map((line) => line.replaceAll(homedir(), "~")),
  });
  console.log(
    `This link fills in a public issue on GitHub about ${name}. Open it, say what happened, and read it before you send it:\n\n${href}`,
  );
}

async function check(place: Place): Promise<number> {
  const { course } = place;
  const result = await grade(place);
  console.log(summary(result).join("\n"));
  if (!result.passed) return 1;
  if (nextUnsolved(course) !== undefined)
    console.log("Run `rising next` for the next one.");
  return 0;
}

export async function reset(place: Place, cwd: string): Promise<void> {
  const { name, target } = place;
  const inside = cwd === target || cwd.startsWith(target + sep);
  printed(await recreate(place));
  console.log(`${name} created again in ${target}`);
  if (inside)
    console.log(
      `Your shell is still in the deleted directory. Go in again:\n  cd ${target}`,
    );
}

/** The learner's file against the solution; a file the learner has not got is printed whole. */
export function solution(place: Place, giveUp: boolean): void {
  const { course, name, target } = place;
  if (!giveUp && !solved(course).has(name))
    throw new Fail(
      `Solve ${name} first. To see the solution without solving it, run \`rising solution --give-up\`.`,
    );
  const folder = join(course.folder, "solutions", name);
  const files = existsSync(folder) ? readdirSync(folder).toSorted() : [];
  if (files.length === 0)
    throw new Fail(`${name} has no solution in this revision.`);
  for (const file of files) {
    const mine = join(target, file);
    const theirs = join(folder, file);
    if (!existsSync(mine)) {
      console.log(`${file}:\n${readFileSync(theirs, "utf8")}`);
      continue;
    }
    const labels = ["-L", `yours/${file}`, "-L", `solution/${file}`];
    const done = spawnSync("diff", ["-u", ...labels, mine, theirs], {
      encoding: "utf8",
    });
    if (done.status === 0) console.log(`${file}: your file is the solution.`);
    else process.stdout.write(done.stdout);
  }
}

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

export async function list(
  slug: string | undefined,
  cwd: string,
): Promise<void> {
  if (slug === undefined && !around(cwd)) {
    for (const card of await catalog())
      console.log(`${card.slug.padEnd(24)} ${card.title}`);
    console.log(
      "\n`rising list COURSE` downloads a course and shows its exercises.",
    );
    return;
  }
  listing((await openHere(slug, cwd)).course);
}

export async function next(
  slug: string | undefined,
  cwd: string,
): Promise<void> {
  const opened = await openHere(slug, cwd);
  const name = nextUnsolved(opened.course);
  if (name === undefined) console.log("You solved every exercise.");
  else await start(placeIn(opened, name), cwd);
}

export async function update(cwd: string): Promise<void> {
  if (localCourses())
    throw new Fail(
      "RISING_COURSES points at your own courses: rising does not change them.",
    );
  const workspace = around(cwd);
  if (!workspace) throw new Fail("Go into a course's workspace first.");
  const course = await open(workspace.course, await latest(workspace.course));
  workspace.revision = course.revision;
  save(workspace);
  console.log(`${course.title} is at its latest revision.`);
}

/** Runs the course's own program, such as its Python, with `args`. */
export async function run(
  slug: string | undefined,
  args: string[],
  cwd: string,
): Promise<number> {
  const { course } = await openHere(slug, cwd);
  const { program } = languageOf(course);
  if (!program) throw new Fail(`${course.slug} has no program to run.`);
  const { command, flags = [], env } = await program(course);
  const done = spawnSync(command, [...flags, ...args], {
    stdio: "inherit",
    env: environment(env),
  });
  return done.status ?? 1;
}

function listing(course: Course): void {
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
