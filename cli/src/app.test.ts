import { afterAll, beforeAll, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createTestApp } from "tui";
import { learn } from "./app";

const root = join(import.meta.dir, "..", "..");
let work = "";

beforeAll(() => {
  work = mkdtempSync(join(tmpdir(), "rising-app-"));
  const built = spawnSync(
    "bun",
    [
      join(root, "packages/course/src/build.ts"),
      "--installed",
      join(root, "courses"),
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
  for (const title of ["Git", "Qiskit"]) expect(listed).toContain(title);
  // Courses sort by slug, so the first is computational-physics, in Spanish.
  app.press("enter");
  await until("Física computacional");
});

test("an exercise is created and graded, and graded again only once its directory changes", async () => {
  const workspace = join(work, "learner", "git");
  mkdirSync(workspace, { recursive: true });
  writeFileSync(
    join(workspace, ".rising.json"),
    JSON.stringify({ course: "git", revision: "" }),
  );
  // Inside a workspace the app opens its course, at the next exercise to solve.
  const { ui, app, screen, until } = open(workspace);
  await ui.start();
  await until("Working tree, index and repository");

  app.press("enter");
  const graded = await until("✗");
  expect(graded).toContain("Work in 1.1-three-places.");
  expect(graded).toContain("Not solved yet.");

  const unchanged = ui.tick();
  expect(screen()).not.toContain("Checking…");
  await unchanged;

  writeFileSync(join(workspace, "1.1-three-places", "notes.txt"), "hello\n");
  const changed = ui.tick();
  expect(screen()).toContain("Checking…");
  await changed;
  expect(screen()).not.toContain("Checking…");
});
