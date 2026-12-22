import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { siteContent } from "./build";
import { rank, searchEntries } from "./search";
import { Syllabus } from "./syllabus";

const COURSES = join(import.meta.dir, "../../../courses");
const courses = readdirSync(COURSES)
  .toSorted()
  .filter((name) => existsSync(join(COURSES, name, "course.toml")))
  .map((name) => siteContent(new Syllabus(join(COURSES, name))).course);
const hits = searchEntries(courses);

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
        /ghz|bell/i.test([hit.title, hit.place, hit.terms].join(" ")),
      ),
    ).toBe(true);
  });

  test("a command opens the section that teaches it", () => {
    for (const [query, title] of [
      ["git stash", "Stash"],
      ["git reflog", "The reflog"],
      ["git worktree", "A second working tree"],
    ] as const)
      expect(rank(hits, query)[0], query).toMatchObject({
        kind: "section",
        title,
      });
  });
});
