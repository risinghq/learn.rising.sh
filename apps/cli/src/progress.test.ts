import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Course } from "./course";
import { record } from "./progress";

const work = mkdtempSync(join(tmpdir(), "rising-progress-"));
const names = ["XDG_STATE_HOME", "XDG_CONFIG_HOME", "RISING_SITE"] as const;
const before = names.map((name) => process.env[name]);
let release = (): void => {};
const held = new Promise<void>((resolve) => (release = resolve));
let first = (): void => {};
const reached = new Promise<void>((resolve) => (first = resolve));
let posts = 0;

const site = Bun.serve({
  port: 0,
  async fetch() {
    if (posts++ === 0) {
      first();
      await held;
    }
    return Response.json({}, { status: 201 });
  },
});

beforeAll(() => {
  Object.assign(process.env, {
    XDG_STATE_HOME: join(work, "state"),
    XDG_CONFIG_HOME: join(work, "config"),
    RISING_SITE: `http://localhost:${site.port}`,
  });
  mkdirSync(join(work, "config", "rising"), { recursive: true });
  writeFileSync(
    join(work, "config", "rising", "auth.json"),
    JSON.stringify({ token: "t" }),
  );
});

afterAll(() => {
  names.forEach((name, index) => {
    const value = before[index];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  });
  site.stop(true);
});

test("a solve recorded while an upload waits keeps both solves", async () => {
  const course = {
    slug: "race",
    revision: "r1",
    exercises: [{ name: "a" }, { name: "b" }],
  } as unknown as Course;
  const slow = record(course, "a");
  await reached;
  await record(course, "b");
  release();
  await slow;
  const saved = JSON.parse(
    readFileSync(
      join(work, "state", "rising", "progress", "race.json"),
      "utf8",
    ),
  ) as { exercise: string; state: string }[];
  expect(saved.map((entry) => [entry.exercise, entry.state])).toEqual([
    ["a", "synced"],
    ["b", "synced"],
  ]);
});
