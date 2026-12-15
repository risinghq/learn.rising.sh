import { expect, test } from "bun:test";
import { join } from "node:path";
import { siteContent } from "./build";
import { llmsText } from "./llms";
import { outline } from "./outline";
import { Syllabus } from "./syllabus";
import type { Card } from "./types";

const COURSES = join(import.meta.dir, "../../../courses");

test("llms.txt lists each lesson of a course under its unit, as a link to the page", () => {
  const course = siteContent(new Syllabus(join(COURSES, "numba"))).course;
  const cards = [{ slug: "numba" }] as Card[];
  const text = llmsText("https://example.test", cards, [outline(course)]);
  expect(text).toStartWith("# Rising Learn\n");
  expect(text).toContain("### Faster loops");
  expect(text).toContain("](https://example.test/numba/less-work)");
  expect(text.indexOf("### Faster loops")).toBeGreaterThan(
    text.indexOf("](https://example.test/numba/"),
  );
});
