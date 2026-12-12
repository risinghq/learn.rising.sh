// The `rising` command: one verb per learner action. docs/cli.md describes each.

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { forget, login } from "./auth";
import { resolve, type Course } from "./course";
import { check, listing, print, reset, start, type Place } from "./exercise";
import { Fail } from "./fail";
import { say, userLang } from "./messages";
import { nextUnsolved, sync } from "./progress";
import { python } from "./runtime";
import { catalog, latest, localCourses, open } from "./store";
import { watch } from "./watch";
import {
  around,
  exerciseAt,
  placeFor,
  save,
  type Workspace,
} from "./workspace";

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

/** The exercise `wanted` ("git/1.1") names, or the one the current directory is in. */
async function locate(
  wanted: string | undefined,
  mark = false,
): Promise<Place> {
  if (wanted === undefined) {
    const workspace = around(process.cwd());
    const name = workspace ? exerciseAt(workspace, process.cwd()) : undefined;
    if (!workspace || name === undefined)
      throw new Fail(say(userLang(), "outside"));
    const course = await open(workspace.course, workspace.revision);
    if (!course.exercises.some((exercise) => exercise.name === name)) {
      throw new Fail(say(course.lang, "outside"));
    }
    return { course, name, target: join(workspace.root, name) };
  }
  const slash = wanted.indexOf("/");
  if (slash < 1 || slash === wanted.length - 1) {
    throw new Fail(say(userLang(), "bad_ref", { ref: wanted }));
  }
  const { course, workspace } = await inWorkspace(wanted.slice(0, slash), mark);
  const name = resolve(course, wanted.slice(slash + 1));
  return { course, name, target: join(workspace.root, name) };
}

/** The course named, else the one of the workspace around the current directory. */
function courseSlug(named: string | undefined): string {
  if (named !== undefined) return named;
  const workspace = around(process.cwd());
  if (!workspace) throw new Fail(say(userLang(), "pick"));
  return workspace.course;
}

async function list(named: string | undefined): Promise<void> {
  if (named === undefined && !around(process.cwd())) {
    for (const card of await catalog())
      console.log(`${card.slug.padEnd(24)} ${card.title}`);
    console.log(`\n${say(userLang(), "catalog_more")}`);
    return;
  }
  listing((await inWorkspace(courseSlug(named))).course);
}

async function next(named: string | undefined): Promise<void> {
  const { course, workspace } = await inWorkspace(courseSlug(named), true);
  const name = nextUnsolved(course);
  if (name === undefined) console.log(say(course.lang, "done"));
  else start({ course, name, target: join(workspace.root, name) });
}

/** Move the workspace around the current directory to its course's latest revision. */
async function update(): Promise<void> {
  if (localCourses()) throw new Fail(say(userLang(), "local"));
  const workspace = around(process.cwd());
  if (!workspace) throw new Fail(say(userLang(), "pick"));
  const course = await open(workspace.course, await latest(workspace.course));
  workspace.revision = course.revision;
  save(workspace);
  console.log(say(course.lang, "updated", { course: course.title }));
}

/** `rising python [--course C] ARGS`: the course's Python, with its packages. */
async function runPython(args: string[]): Promise<number> {
  let named: string | undefined;
  if (args[0] === "--course") {
    named = args[1];
    args = args.slice(2);
  }
  const { course } = await inWorkspace(courseSlug(named));
  const done = spawnSync(python(course), args, { stdio: "inherit" });
  return done.status ?? 1;
}

async function run(argv: string[]): Promise<number> {
  const [verb, ...rest] = argv;
  const arg = rest.find((word) => !word.startsWith("--"));
  switch (verb) {
    case "pull": {
      if (arg === undefined) throw new Fail(say(userLang(), "help"));
      const place = await locate(arg, true);
      if (rest.includes("--force")) reset(place);
      else start(place);
      return 0;
    }
    case "test":
      return check(await locate(undefined));
    case "watch":
      return watch(await locate(arg));
    case "show":
      print(await locate(arg), "readme.md");
      return 0;
    case "hint":
      print(await locate(arg), "hints.md");
      return 0;
    case "reset":
      reset(await locate(arg, true));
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
      console.log(say(userLang(), "logout_done"));
      return 0;
    case "sync":
      await sync((await inWorkspace(courseSlug(arg))).course);
      return 0;
    case undefined:
    case "help":
    case "--help":
    case "-h":
      console.log(say(userLang(), "help"));
      return 0;
    default:
      throw new Fail(say(userLang(), "usage", { verb }));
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
