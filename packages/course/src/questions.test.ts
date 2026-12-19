import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseNumber } from "./answer";

const coursesDir = join(import.meta.dir, "../../../courses");

const lessons = () =>
  readdirSync(coursesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((course) => {
      const dir = join(coursesDir, course.name, "lessons");
      try {
        return readdirSync(dir)
          .filter((name) => name.endsWith(".md"))
          .map((name) => ({
            path: `${course.name}/${name}`,
            text: readFileSync(join(dir, name), "utf8"),
          }));
      } catch {
        return [];
      }
    });

const questions = (text: string) =>
  [
    ...text.matchAll(
      /<details data-kind="(\w+)"([^>]*)>\n<summary>[^<]*<\/summary>\n([\s\S]*?)<\/details>/g,
    ),
  ].map((match) => ({
    kind: match[1]!,
    attributes: match[2]!,
    body: match[3]!,
  }));

const attribute = (attributes: string, name: string) =>
  new RegExp(`\\sdata-${name}="([^"]*)"`).exec(attributes)?.[1];

test("a number question carries a numeric answer", () => {
  const bad = lessons().flatMap(({ path, text }) =>
    questions(text)
      .filter((q) => q.kind === "number")
      .filter(
        (q) =>
          parseNumber(attribute(q.attributes, "answer") ?? "") === undefined,
      )
      .map(() => path),
  );
  expect(bad).toEqual([]);
});

test("a written question has a unique id and a rubric list", () => {
  const bad = lessons().flatMap(({ path, text }) => {
    const written = questions(text).filter((q) => q.kind === "written");
    const ids = written.map((q) => attribute(q.attributes, "id"));
    const duplicated =
      ids.length !== new Set(ids).size || ids.includes(undefined);
    const bare = written.some((q) => !/<\/ul>\s*$|^- .+$/m.test(q.body));
    return duplicated || bare ? [path] : [];
  });
  expect(bad).toEqual([]);
});

test("every question uses a known kind", () => {
  const bad = lessons().flatMap(({ path, text }) =>
    questions(text)
      .filter((q) => q.kind !== "number" && q.kind !== "written")
      .map(() => path),
  );
  expect(bad).toEqual([]);
});
