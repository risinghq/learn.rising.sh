import { expect, test } from "bun:test";
import { previous, upNext, type Visit } from "./order";
import type { Outline } from "./types";

const lessons = [
  {
    id: "a",
    sections: ["one", "two", "three"],
    tasks: [
      { name: "opening" },
      { name: "a1", section: "one" },
      { name: "a2", section: "one" },
      { name: "a3", section: "three" },
    ],
  },
  { id: "b", sections: [], tasks: [] },
  { id: "c", sections: ["one"], tasks: [{ name: "c1", section: "one" }] },
];
const course = { lessons } as unknown as Outline;

const label = (v: Visit | undefined) => {
  if (!v) return undefined;
  if ("task" in v) return v.task.name;
  return v.section ? `${v.lesson.id}#${v.section}` : v.lesson.id;
};

test("lessons follow each other, since each holds its exercises", () => {
  expect(label(upNext(course, "a"))).toBe("b");
  expect(label(upNext(course, "b"))).toBe("c");
  expect(label(upNext(course, "c"))).toBeUndefined();
  expect(label(previous(course, "c"))).toBe("b");
  expect(label(previous(course, "a"))).toBeUndefined();
});

test("an exercise's page leads back into the lesson after the section that holds it", () => {
  expect(label(upNext(course, "a", "opening"))).toBe("a#one");
  expect(label(upNext(course, "a", "a1"))).toBe("a2");
  expect(label(upNext(course, "a", "a2"))).toBe("a#two");
  expect(label(upNext(course, "a", "a3"))).toBe("b");
  expect(label(upNext(course, "c", "c1"))).toBeUndefined();
});

test("an exercise's page goes back to the section that teaches it", () => {
  expect(label(previous(course, "a", "opening"))).toBe("a");
  expect(label(previous(course, "a", "a2"))).toBe("a#one");
});
