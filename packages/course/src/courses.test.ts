// Every course in the repository compiles into data the reader can show in full, and its archive
// carries no solution.

import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { learner } from "./build";
import { archive, members } from "./bundle";

const COURSES = join(import.meta.dir, "../../../courses");
const folders = readdirSync(COURSES)
  .toSorted()
  .filter((name) => existsSync(join(COURSES, name, "course.toml")));

// The names in a ustar archive: 100 bytes of name, 155 of prefix at offset 345.
function names(tar: Uint8Array): string[] {
  const text = (start: number, length: number) =>
    new TextDecoder()
      .decode(tar.subarray(start, start + length))
      .replace(/\0.*$/s, "");
  const found: string[] = [];
  for (let at = 0; at + 512 <= tar.length && tar[at] !== 0;) {
    const prefix = text(at + 345, 155);
    found.push(prefix ? `${prefix}/${text(at, 100)}` : text(at, 100));
    const size = Number.parseInt(text(at + 124, 12), 8);
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return found;
}

for (const name of folders) {
  const folder = join(COURSES, name);
  describe(name, () => {
    test("the archive carries the course files but no solution", () => {
      const files = members(folder);
      const inside = names(gunzipSync(archive(files)));
      expect(inside).toEqual(files.map((file) => file.path));
      expect(inside).toContain("course.toml");
      expect(
        inside.filter((path) => /(^|\/)solution(\.|\/|$)/.test(path)),
      ).toEqual([]);
    });

    test("only a course of Python exercises carries qgcheck and a runtime", () => {
      const python = readdirSync(join(folder, "exercises")).some((exercise) =>
        existsSync(join(folder, "exercises", exercise, "check.py")),
      );
      const paths = members(folder).map((file) => file.path);
      expect(paths.includes("graders/qgcheck/__main__.py")).toBe(python);
      expect(learner(folder).course.runtime !== null).toBe(python);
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

    test("units name existing lessons", () => {
      const ids = new Set(course.lessons.map((lesson) => lesson.id));
      for (const unit of course.units)
        for (const id of unit.lessons)
          expect(ids.has(id), unit.title).toBe(true);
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
