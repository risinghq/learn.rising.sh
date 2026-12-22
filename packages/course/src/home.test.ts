import { expect, test } from "bun:test";
import { home, type Place } from "./home";
import type { LessonRef } from "./types";

const lesson = (
  id: string,
  held: { tasks?: string[]; sections?: string[]; questions?: string[] },
): LessonRef => ({
  id,
  title: id,
  summary: "",
  tasks: (held.tasks ?? []).map((name) => ({ name, title: name })),
  sections: held.sections ?? [],
  questions: held.questions ?? [],
});

const course = {
  lessons: [
    lesson("merge", { sections: ["conflicts", "going-further"] }),
    lesson("rebase", {
      tasks: ["squash"],
      sections: ["replay", "going-further"],
      questions: ["why-replay"],
    }),
    lesson("bisect", { sections: ["going-further"] }),
  ],
};

test.each<[string, Place, string]>([
  ["a moved exercise", { lesson: "merge", exercise: "squash" }, "rebase"],
  ["a moved section", { lesson: "merge", section: "replay" }, "rebase"],
  ["a moved question", { lesson: "merge", question: "why-replay" }, "rebase"],
  [
    "a section of a lesson that is gone",
    { lesson: "x", section: "replay" },
    "rebase",
  ],
  ["a section that stayed", { lesson: "merge", section: "conflicts" }, "merge"],
  [
    "a title its own lesson has",
    { lesson: "bisect", section: "going-further" },
    "bisect",
  ],
  [
    "a title several others have",
    { lesson: "x", section: "going-further" },
    "x",
  ],
  ["a name nothing has", { lesson: "merge", exercise: "gone" }, "merge"],
  ["a whole lesson", { lesson: "merge" }, "merge"],
])("%s", (_, place, lives) => {
  expect(home(course, place)).toBe(lives);
});
