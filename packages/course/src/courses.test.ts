import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { exercisePack, siteContent } from "./build";
import { Syllabus } from "./syllabus";
import { entries, pack } from "./tar";

const COURSES = join(import.meta.dir, "../../../courses");
const folders = readdirSync(COURSES)
  .toSorted()
  .filter((name) => existsSync(join(COURSES, name, "course.toml")));

for (const name of folders) {
  const folder = join(COURSES, name);
  const found = new Syllabus(folder);
  describe(name, () => {
    test("the pack carries exercises and their code, not pages or .meta", () => {
      const { files } = exercisePack(found);
      const inside = [...entries(pack(files))].map((file) => file.path);
      expect(inside).toEqual(files.map((file) => file.path));
      expect(inside).toContain("course.json");
      expect(
        inside.filter((path) =>
          /(^|\/)\.meta\/|^lessons\/|^figures\/|^art\/|^course\.toml$|(readme|hints)\.md$/.test(
            path,
          ),
        ),
      ).toEqual([]);
    });

    test("every exercise in the pack has a task and hints", () => {
      for (const item of exercisePack(found).pack.exercises) {
        expect(item.task, item.name).not.toBe("");
        expect(item.hints.length, item.name).toBeGreaterThan(0);
      }
    });

    if (!existsSync(join(folder, "lessons"))) return;
    const { course } = siteContent(found);

    test("every lesson has steps with content", () => {
      for (const lesson of course.lessons) {
        expect(lesson.steps.length).toBeGreaterThan(0);
        for (const step of lesson.steps) {
          const body =
            "exercise" in step ? step.exercise.task.trim() : step.blocks;
          expect(body.length, `${lesson.id}: ${step.title}`).toBeGreaterThan(0);
        }
      }
    });

    test("every figure a lesson draws exists", () => {
      for (const lesson of course.lessons) {
        const drawn = lesson.steps
          .flatMap((step) => ("blocks" in step ? step.blocks : []))
          .flatMap((block) => (block.kind === "figure" ? [block.name] : []));
        for (const figure of drawn) {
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
