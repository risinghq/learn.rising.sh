import { afterAll, beforeAll, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PACK_FORMAT, PACK_MANIFEST } from "@learn/course/layout";
import { INSTALL_COMMAND, REPOSITORY } from "@learn/course/site";
import { createTestApp } from "tui";
import { learn } from "./app";

const root = join(import.meta.dir, "..", "..", "..");
let work = "";

beforeAll(() => {
  work = mkdtempSync(join(tmpdir(), "rising-app-"));
  const built = spawnSync(
    "bun",
    [
      join(root, "packages/course/src/build.ts"),
      "--installed",
      join(import.meta.dir, "..", "test", "courses"),
      join(work, "courses"),
    ],
    { stdio: "inherit" },
  );
  if (built.status !== 0) throw new Error("the courses did not build");
  Object.assign(process.env, {
    RISING_COURSES: join(work, "courses"),
    HOME: join(work, "home"),
    XDG_STATE_HOME: join(work, "state"),
    XDG_DATA_HOME: join(work, "data"),
    XDG_CONFIG_HOME: join(work, "config"),
    XDG_CACHE_HOME: join(work, "cache"),
    LC_ALL: "en_US.UTF-8",
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
  });
});

afterAll(() => rmSync(work, { recursive: true, force: true }));

function open(from: string) {
  mkdirSync(from, { recursive: true });
  const redraw: (() => void)[] = [];
  const ui = learn(from, {
    redraw: () => redraw[0]?.(),
    stop: () => {},
    crash: (error) => {
      throw error;
    },
  });
  const app = createTestApp({
    view: ui.view,
    keys: ui.keys,
    columns: 120,
    rows: 40,
  });
  redraw.push(() => app.frame.redraw());
  const screen = () => {
    app.settle();
    return app.screen().join("\n");
  };
  /** Waits for the screen to show `wanted`: the app creates and grades in the background. */
  async function until(wanted: string): Promise<string> {
    for (let waited = 0; waited < 30_000; waited += 20) {
      if (screen().includes(wanted)) return screen();
      await Bun.sleep(20);
    }
    throw new Error(`the screen never showed ${wanted}:\n${screen()}`);
  }
  return { ui, app, screen, until };
}

test("the catalog lists every course, and enter opens the highlighted one", async () => {
  const { ui, app, until } = open(join(work, "fresh"));
  await ui.start();
  const listed = await until("Courses");
  for (const title of ["First course", "Second course"])
    expect(listed).toContain(title);
  app.press("enter");
  await until("Basics");
});

test("a pack from a newer format tells the learner to update rising", () => {
  const courses = join(work, "newer");
  cpSync(join(work, "courses", "first"), join(courses, "first"), {
    recursive: true,
  });
  const manifest = join(courses, "first", PACK_MANIFEST);
  const pack = JSON.parse(readFileSync(manifest, "utf8"));
  writeFileSync(manifest, JSON.stringify({ ...pack, format: PACK_FORMAT + 1 }));

  const listed = spawnSync(
    "bun",
    [join(import.meta.dir, "main.ts"), "list", "first"],
    {
      env: { ...process.env, RISING_COURSES: courses },
      encoding: "utf8",
    },
  );
  expect(listed.status).toBe(1);
  expect(listed.stderr).toContain("first needs a newer rising");
  expect(listed.stderr).toContain(INSTALL_COMMAND);
});

test("a command run in a folder that was deleted and created again says to go back in", () => {
  const folder = join(work, "reset-under-shell");
  mkdirSync(folder);
  const main = join(import.meta.dir, "main.ts");
  const listed = spawnSync(
    "sh",
    [
      "-c",
      'cd "$1" && rmdir "$1" && mkdir "$1" && exec bun "$2" list',
      "sh",
      folder,
      main,
    ],
    { encoding: "utf8" },
  );
  expect(listed.status).toBe(1);
  expect(listed.stderr).toContain(
    `deleted and created again, as \`rising reset\` does. Go into it again:\n  cd ${folder}`,
  );
});

test("the solution waits for a solve or a give-up", () => {
  const workspace = join(work, "learner", "first");
  mkdirSync(workspace, { recursive: true });
  writeFileSync(
    join(workspace, ".rising.json"),
    JSON.stringify({ course: "first", revision: "" }),
  );
  const rising = (...args: string[]) =>
    spawnSync("bun", [join(import.meta.dir, "main.ts"), ...args], {
      cwd: workspace,
      encoding: "utf8",
    });
  const refused = rising("solution", "first/make-a-file");
  expect(refused.status).toBe(1);
  expect(refused.stderr).toContain("Solve make-a-file first");
  const given = rising("solution", "first/make-a-file", "--give-up");
  expect(given.status).toBe(0);
  expect(given.stdout).toContain("echo hello > answer.txt");
});

test("a report names the failed checks and keeps the learner's folder out", () => {
  const workspace = join(work, "home", "report", "first");
  mkdirSync(workspace, { recursive: true });
  const rising = (...args: string[]) =>
    spawnSync("bun", [join(import.meta.dir, "main.ts"), ...args], {
      cwd: workspace,
      encoding: "utf8",
    });
  expect(rising("pull", "first/make-a-file").status).toBe(0);
  const reported = rising("report", "first/make-a-file");
  expect(reported.status).toBe(0);
  const link = new URL(reported.stdout.trim().split("\n").at(-1)!);
  expect(link.origin + link.pathname).toBe(`${REPOSITORY}/issues/new`);
  expect(link.searchParams.get("title")).toBe("Problem in first/make-a-file");
  const body = link.searchParams.get("body")!;
  expect(body).toContain("- Not passing: ");
  expect(body).not.toContain(work);
});

test("an exercise is created and graded, and graded again only once its directory changes", async () => {
  const workspace = join(work, "learner", "first");
  mkdirSync(workspace, { recursive: true });
  writeFileSync(
    join(workspace, ".rising.json"),
    JSON.stringify({ course: "first", revision: "" }),
  );
  // Inside a workspace the app opens its course, at the next exercise to solve.
  const { ui, app, screen, until } = open(workspace);
  await ui.start();
  await until("Make a file");

  app.press("enter");
  const graded = await until("✗");
  expect(graded).toContain("Work in make-a-file.");
  expect(graded).toContain("Not solved yet.");

  const unchanged = ui.tick();
  expect(screen()).not.toContain("Checking…");
  await unchanged;

  writeFileSync(join(workspace, "make-a-file", "notes.txt"), "hello\n");
  const changed = ui.tick();
  expect(screen()).toContain("Checking…");
  await changed;
  expect(screen()).not.toContain("Checking…");
});
