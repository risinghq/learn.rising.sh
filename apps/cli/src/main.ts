import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { runApp } from "tui";
import { learn } from "./app";
import { forget, login } from "./auth";
import {
  check,
  checkJson,
  listing,
  print,
  reset,
  start,
  watch,
} from "./commands";
import { find, type Course } from "./course";
import type { Place } from "./exercise";
import { Fail } from "./fail";
import { nextUnsolved, sync } from "./progress";
import { python } from "./runtime";
import { catalog, latest, localCourses, open } from "./store";
import { POLL_MS } from "./watch";
import {
  around,
  exerciseAt,
  placeFor,
  save,
  type Workspace,
} from "./workspace";

const HELP = `rising: courses from learn.rising.sh on your machine.

  rising pull COURSE/EXERCISE [--force]   create an exercise, such as git/three-places
  rising next [COURSE]                    create the first unsolved exercise
  rising test                             check the exercise you are in
  rising watch [COURSE/EXERCISE]          check again after each change
  rising show [COURSE/EXERCISE]           print the task
  rising hint [COURSE/EXERCISE]           print the hints
  rising reset [COURSE/EXERCISE]          delete your work and create it again
  rising list [COURSE]                    list the courses, or one course's exercises
  rising update                           move this course to its latest revision
  rising python [--course C] ARGS         run the course's Python, with its packages
  rising login | logout | sync            keep your progress in your account`;

const OUTSIDE =
  "You are not inside an exercise. Go into its directory or name it.";
const PICK = "Name a course. `rising list` shows them.";

/**
 * Course `slug` at the revision of its workspace. With `mark`, for a verb that creates an
 * exercise, a new workspace gets its marker.
 */
async function inWorkspace(
  slug: string,
  mark = false,
): Promise<{ course: Course; workspace: Workspace }> {
  const workspace = placeFor(slug, process.cwd());
  const course = await open(slug, workspace.revision || undefined);
  if (mark && workspace.revision !== course.revision) {
    workspace.revision = course.revision;
    save(workspace);
  }
  return { course, workspace };
}

/** The exercise `wanted` ("git/three-places") names, or the one the current directory is in. */
async function locate(
  wanted: string | undefined,
  mark = false,
): Promise<Place> {
  if (wanted === undefined) {
    const workspace = around(process.cwd());
    const name = workspace ? exerciseAt(workspace, process.cwd()) : undefined;
    if (!workspace || name === undefined) throw new Fail(OUTSIDE);
    const course = await open(workspace.course, workspace.revision);
    if (!course.exercises.some((exercise) => exercise.name === name)) {
      throw new Fail(OUTSIDE);
    }
    return { course, name, target: join(workspace.root, name) };
  }
  const slash = wanted.indexOf("/");
  if (slash < 1 || slash === wanted.length - 1) {
    throw new Fail(`${wanted}: use course/exercise, such as git/three-places.`);
  }
  const { course, workspace } = await inWorkspace(wanted.slice(0, slash), mark);
  const name = find(course, wanted.slice(slash + 1));
  return { course, name, target: join(workspace.root, name) };
}

/** The course named, else the one of the workspace around the current directory. */
function courseSlug(named: string | undefined): string {
  if (named !== undefined) return named;
  const workspace = around(process.cwd());
  if (!workspace) throw new Fail(PICK);
  return workspace.course;
}

async function list(named: string | undefined): Promise<void> {
  if (named === undefined && !around(process.cwd())) {
    for (const card of await catalog())
      console.log(`${card.slug.padEnd(24)} ${card.title}`);
    console.log(
      "\n`rising list COURSE` downloads a course and shows its exercises.",
    );
    return;
  }
  listing((await inWorkspace(courseSlug(named))).course);
}

async function next(named: string | undefined): Promise<void> {
  const { course, workspace } = await inWorkspace(courseSlug(named), true);
  const name = nextUnsolved(course);
  if (name === undefined) console.log("You solved every exercise.");
  else await start({ course, name, target: join(workspace.root, name) });
}

/** Move the workspace around the current directory to its course's latest revision. */
async function update(): Promise<void> {
  if (localCourses())
    throw new Fail(
      "RISING_COURSES points at your own courses: rising does not change them.",
    );
  const workspace = around(process.cwd());
  if (!workspace) throw new Fail(PICK);
  const course = await open(workspace.course, await latest(workspace.course));
  workspace.revision = course.revision;
  save(workspace);
  console.log(`${course.title} is at its latest revision.`);
}

/** `rising python [--course C] ARGS`: the course's Python, with its packages. */
async function runPython(args: string[]): Promise<number> {
  let named: string | undefined;
  if (args[0] === "--course") {
    named = args[1];
    args = args.slice(2);
  }
  const { course } = await inWorkspace(courseSlug(named));
  const done = spawnSync(await python(course), args, { stdio: "inherit" });
  return done.status ?? 1;
}

/** The app, until the learner quits it. */
async function app(): Promise<number> {
  const crashed: Error[] = [];
  const handles = { redraw: () => {}, stop: () => {} };
  const ui = learn(process.cwd(), {
    redraw: () => handles.redraw(),
    stop: () => handles.stop(),
    crash: (error) => {
      crashed.push(error);
      handles.stop();
    },
  });
  const running = runApp({ view: ui.view, keys: ui.keys });
  handles.redraw = running.redraw;
  handles.stop = running.stop;
  const poll = setInterval(() => void ui.tick(), POLL_MS);
  void ui.start();
  const code = await running.done();
  clearInterval(poll);
  if (crashed[0]) throw crashed[0];
  return code;
}

async function run(argv: string[]): Promise<number> {
  const [verb, ...rest] = argv;
  const arg = rest.find((word) => !word.startsWith("--"));
  switch (verb) {
    case "pull": {
      if (arg === undefined) throw new Fail(HELP);
      const place = await locate(arg, true);
      if (rest.includes("--force")) await reset(place);
      else await start(place);
      return 0;
    }
    case "test":
      return rest.includes("--json")
        ? checkJson(await locate(undefined))
        : check(await locate(undefined));
    case "watch":
      return watch(await locate(arg));
    case "show":
      print(await locate(arg), "readme.md");
      return 0;
    case "hint":
      print(await locate(arg), "hints.md");
      return 0;
    case "reset":
      await reset(await locate(arg, true));
      return 0;
    case "list":
      await list(arg);
      return 0;
    case "next":
      await next(arg);
      return 0;
    case "update":
      await update();
      return 0;
    case "python":
      return runPython(rest);
    case "login":
      await login();
      return 0;
    case "logout":
      forget();
      console.log("Signed out.");
      return 0;
    case "sync":
      await sync((await inWorkspace(courseSlug(arg))).course);
      return 0;
    case undefined:
      if (process.stdin.isTTY && process.stdout.isTTY) return app();
      console.log(HELP);
      return 0;
    case "help":
    case "--help":
    case "-h":
      console.log(HELP);
      return 0;
    default:
      throw new Fail(`Unknown command ${verb}. \`rising help\` lists them.`);
  }
}

async function main(): Promise<void> {
  let code: number;
  try {
    code = await run(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof Fail)) throw error;
    console.error(`error: ${error.message}`);
    code = 1;
  }
  process.exit(code);
}

await main();
