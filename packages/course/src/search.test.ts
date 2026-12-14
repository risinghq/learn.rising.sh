import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { siteContent } from "./build";
import { outline } from "./outline";
import { rank, searchEntries } from "./search";
import { Syllabus } from "./syllabus";

const COURSES = join(import.meta.dir, "../../../courses");
const outlines = readdirSync(COURSES)
  .toSorted()
  .filter((name) => existsSync(join(COURSES, name, "course.toml")))
  .map((name) =>
    outline(siteContent(new Syllabus(join(COURSES, name))).course),
  );
const hits = searchEntries(outlines);

describe("search", () => {
  test("a course title finds its course first", () => {
    expect(rank(hits, "git")[0]).toMatchObject({
      kind: "course",
      href: "/git/",
    });
  });

  test("a word prefix finds an exercise by its title and opens it", () => {
    const found = rank(hits, "bell");
    expect(found.length).toBeGreaterThan(0);
    expect(found.some((hit) => hit.kind === "exercise")).toBe(true);
    for (const hit of found) expect(hit.href).toMatch(/^\/[a-z-]+\//);
  });

  test("every word must match, and nothing matches an empty query", () => {
    expect(rank(hits, "")).toEqual([]);
    expect(rank(hits, "zzzqx")).toEqual([]);
    expect(
      rank(hits, "ghz bell").every((hit) =>
        /ghz|bell/i.test(hit.title + hit.place),
      ),
    ).toBe(true);
  });
});
