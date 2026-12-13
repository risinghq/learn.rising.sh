import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { learner } from "./build";
import { members } from "./bundle";
import { entries, pack } from "./tar";

const COURSES = join(import.meta.dir, "../../../courses");
const folders = readdirSync(COURSES)
  .toSorted()
  .filter((name) => existsSync(join(COURSES, name, "course.toml")));

for (const name of folders) {
  const folder = join(COURSES, name);
  describe(name, () => {
    test("the archive carries the course files but not .meta", () => {
      const files = members(folder);
      const inside = [...entries(pack(files))].map((file) => file.path);
      expect(inside).toEqual(files.map((file) => file.path));
      expect(inside).toContain("course.toml");
      expect(inside.filter((path) => path.includes(".meta/"))).toEqual([]);
    });

    if (!existsSync(join(folder, "lessons"))) return;
    const { course } = learner(folder);

    test("every lesson has steps with content", () => {
      for (const lesson of course.lessons) {
        expect(lesson.steps.length).toBeGreaterThan(0);
        for (const step of lesson.steps) {
          const body = "exercise" in step ? step.exercise.task : step.html;
          expect(body.trim(), `${lesson.id}: ${step.title}`).not.toBe("");
        }
      }
    });

    test("every figure a lesson draws exists", () => {
      for (const lesson of course.lessons) {
        const html = lesson.steps
          .map((step) => ("html" in step ? step.html : ""))
          .join("");
        for (const [, figure] of html.matchAll(/data-figure="([^"]+)"/g)) {
          expect(course.figures, lesson.id).toContain(figure);
          expect(
            existsSync(join(folder, "figures", `${figure}.js`)),
            figure,
          ).toBe(true);
        }
      }
    });
  });
}
