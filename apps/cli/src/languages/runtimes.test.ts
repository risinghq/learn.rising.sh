import { afterAll, beforeAll, expect, test } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Course } from "../course";
import { runtime } from "./runtimes";

let home: string;
const previous = process.env.XDG_CACHE_HOME;

beforeAll(() => {
  home = mkdtempSync(join(tmpdir(), "rising-runtimes-"));
  process.env.XDG_CACHE_HOME = home;
});

afterAll(() => {
  if (previous === undefined) delete process.env.XDG_CACHE_HOME;
  else process.env.XDG_CACHE_HOME = previous;
  rmSync(home, { recursive: true, force: true });
});

function revision(root: string, name: string, usedAt: Date): void {
  mkdirSync(join(root, name), { recursive: true });
  writeFileSync(join(root, name, ".ready"), "");
  utimesSync(join(root, name, ".ready"), usedAt, usedAt);
}

test("a build keeps revisions in recent use and staging folders of live processes", async () => {
  const root = join(home, "rising", "runtimes", "course");
  const dead = Bun.spawnSync(["true"]).pid;
  revision(root, "000000000000", new Date(Date.now() - 2 * 60 * 60 * 1000));
  revision(root, "111111111111", new Date());
  mkdirSync(join(root, `222222222222.${dead}`));
  mkdirSync(join(root, `333333333333.${process.pid}`));

  const course = { slug: "course", runtime: "444444444444" } as Course;
  const target = await runtime(course, async (staging) => {
    mkdirSync(staging);
  });

  expect(target).toBe(join(root, "444444444444"));
  expect(readdirSync(root).toSorted()).toEqual([
    "111111111111",
    `333333333333.${process.pid}`,
    "444444444444",
  ]);
});
