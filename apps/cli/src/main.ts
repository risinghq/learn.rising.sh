import { HOST } from "@learn/course/site";
import { runApp } from "tui";
import { learn } from "./app";
import { forget, login } from "./auth";
import {
  list,
  next,
  print,
  report,
  reset,
  run,
  solution,
  start,
  test,
  update,
  watch,
} from "./commands";
import { Fail } from "./fail";
import { workingFolder } from "./folder";
import { locate, openHere } from "./locate";
import { sync } from "./progress";
import { VERSION } from "./site";
import { POLL_MS } from "./watch";

const HELP = `rising: courses from ${HOST} on your machine.

  rising pull COURSE/EXERCISE [--force]   create an exercise, such as git/three-places
  rising next [COURSE]                    create the first unsolved exercise
  rising test [--json]                    check the exercise you are in
  rising watch [COURSE/EXERCISE]          check again after each change
  rising show [COURSE/EXERCISE]           print the task
  rising hint [COURSE/EXERCISE]           print the hints
  rising solution [--give-up]             compare your file with the solution, once solved
  rising reset [COURSE/EXERCISE]          delete your work and create it again
  rising report [COURSE/EXERCISE]         print a link to report a problem with it
  rising list [COURSE]                 list the courses, or one course's exercises
  rising update                           move this course to its latest revision
  rising run [--course C] ARGS            run the course's own program, such as its Python
  rising login | logout | sync            keep your progress in your account
  rising --version                        print this build's version`;

async function app(cwd: string): Promise<number> {
  const crashed: Error[] = [];
  const handles = { redraw: () => {}, stop: () => {} };
  const ui = learn(cwd, {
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

function runArgs(rest: string[]): [string | undefined, string[]] {
  if (rest[0] === "--course") return [rest[1], rest.slice(2)];
  return [undefined, rest];
}

async function dispatch(argv: string[]): Promise<number> {
  const [verb, ...rest] = argv;
  const arg = rest.find((word) => !word.startsWith("--"));
  const cwd = workingFolder;
  switch (verb) {
    case "pull": {
      if (arg === undefined) throw new Fail(HELP);
      const place = await locate(arg, cwd());
      if (rest.includes("--force")) await reset(place, cwd());
      else await start(place, cwd());
      return 0;
    }
    case "test":
      return test(await locate(undefined, cwd()), rest.includes("--json"));
    case "watch":
      return watch(await locate(arg, cwd()));
    case "show":
      print(await locate(arg, cwd()), "task");
      return 0;
    case "hint":
      print(await locate(arg, cwd()), "hints");
      return 0;
    case "solution":
      solution(await locate(arg, cwd()), rest.includes("--give-up"));
      return 0;
    case "reset":
      await reset(await locate(arg, cwd()), cwd());
      return 0;
    case "report":
      await report(await locate(arg, cwd()));
      return 0;
    case "list":
      await list(arg, cwd());
      return 0;
    case "next":
      await next(arg, cwd());
      return 0;
    case "update":
      await update(cwd());
      return 0;
    case "run":
      return run(...runArgs(rest), cwd());
    case "login":
      await login();
      return 0;
    case "logout":
      forget();
      console.log("Signed out.");
      return 0;
    case "sync":
      await sync((await openHere(arg, cwd())).course);
      return 0;
    case undefined:
      if (process.stdin.isTTY && process.stdout.isTTY) return app(cwd());
      console.log(HELP);
      return 0;
    case "help":
    case "--help":
    case "-h":
      console.log(HELP);
      return 0;
    case "--version":
    case "version":
      console.log(`rising ${VERSION}`);
      return 0;
    default:
      throw new Fail(`Unknown command ${verb}. \`rising help\` lists them.`);
  }
}

async function main(): Promise<void> {
  let code: number;
  try {
    code = await dispatch(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof Fail)) throw error;
    console.error(`error: ${error.message}`);
    code = 1;
  }
  process.exit(code);
}

await main();
