import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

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

const WORDS = ["first", "second", "third", "fourth", "fifth"];

const stated = (explanation: string) => {
  const digit = /^(?:The answer is|Option) (\d)\b/.exec(explanation);
  if (digit) return Number(digit[1]);
  const word = /^The (first|second|third|fourth|fifth)\b/.exec(explanation);
  return word ? WORDS.indexOf(word[1]!) + 1 : undefined;
};

const blocks = (text: string) =>
  [
    ...text.matchAll(
      /((?:^\d+\. .*\n(?:[ \t]+.*\n)*\n?)+)<details( data-answer="(\d+)")?>\n<summary>(\w+)<\/summary>\n\n?([^\n]*)/gm,
    ),
  ].map((match) => ({
    options: (match[1]!.match(/^\d+\. /gm) ?? []).length,
    answer: match[3] === undefined ? undefined : Number(match[3]),
    label: match[4]!,
    lead: match[5]!,
  }));

test("every option list that ends in a Result reveal carries its answer", () => {
  const missing = lessons().flatMap(({ path, text }) =>
    blocks(text)
      .filter((b) => b.label === "Result" && b.answer === undefined)
      .map(() => path),
  );
  expect(missing).toEqual([]);
});

test("an answer marker names an option that exists", () => {
  const wrong = lessons().flatMap(({ path, text }) =>
    blocks(text)
      .filter(
        (b) =>
          b.answer !== undefined && !(b.answer >= 1 && b.answer <= b.options),
      )
      .map((b) => `${path}: answer ${b.answer} of ${b.options}`),
  );
  expect(wrong).toEqual([]);
});

test("the marker agrees with the option the explanation names", () => {
  const clash = lessons().flatMap(({ path, text }) =>
    blocks(text)
      .filter(
        (b) =>
          b.answer !== undefined &&
          stated(b.lead) !== undefined &&
          stated(b.lead) !== b.answer,
      )
      .map((b) => `${path}: marker ${b.answer}, text says ${stated(b.lead)}`),
  );
  expect(clash).toEqual([]);
});
