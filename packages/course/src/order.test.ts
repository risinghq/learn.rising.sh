import { expect, test } from "bun:test";
import { previous, upNext, type Visit } from "./order";
import type { Outline } from "./types";

const lessons = [
  { id: "a", tasks: ["a1", "a2"] },
  { id: "b", tasks: [] },
  { id: "c", tasks: ["c1"] },
].map(({ id, tasks }) => ({
  id,
  title: id,
  tasks: tasks.map((name) => ({ name, title: name })),
}));
const course = { lessons } as unknown as Outline;

const label = (v: Visit | undefined) =>
  !v ? undefined : "task" in v ? v.task.name : v.lesson.id;

test("reading order runs lesson, its exercises, next lesson", () => {
  const seen: string[] = ["a"];
  let step = upNext(course, "a");
  while (step) {
    seen.push(label(step)!);
    step =
      "task" in step
        ? upNext(course, step.lessonId, step.task.name)
        : upNext(course, step.lesson.id);
  }
  expect(seen).toEqual(["a", "a1", "a2", "b", "c", "c1"]);
});

test("previous is the exact reverse", () => {
  const seen: string[] = ["c1"];
  let step = previous(course, "c", "c1");
  while (step) {
    seen.push(label(step)!);
    step =
      "task" in step
        ? previous(course, step.lessonId, step.task.name)
        : previous(course, step.lesson.id);
  }
  expect(seen).toEqual(["c1", "c", "b", "a2", "a1", "a"]);
});
