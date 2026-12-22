import type { Block } from "./blocks";
import type { Exercise, Lesson, Step, TaskRef } from "./types";

type Section = {
  id: string;
  title: string;
  blocks: Block[];
  tasks: TaskRef[];
};

/** The first step is the intro when it has the lesson's title or none. */
export type LessonPage = {
  intro?: Block[];
  /** Exercises named before the first section. */
  opening: TaskRef[];
  sections: Section[];
};

export function exercise(step: Step): Exercise | undefined {
  return "exercise" in step ? step.exercise : undefined;
}

/** The ids of the lesson's written questions. */
export function questions(item: Lesson): string[] {
  return item.steps
    .flatMap((step) => ("blocks" in step ? step.blocks : []))
    .flatMap((block) => (block.kind === "written" ? [block.id] : []));
}

export function lessonPage(item: Lesson): LessonPage {
  const page: LessonPage = { opening: [], sections: [] };
  const taken = new Set<string>();
  for (const [i, step] of item.steps.entries()) {
    if ("blocks" in step) {
      const { title, blocks } = step;
      if (i === 0 && (title === "" || title === item.title))
        page.intro = blocks;
      else {
        const id = anchor(title, page.sections.length + 1, taken);
        page.sections.push({ id, title, blocks, tasks: [] });
      }
      continue;
    }
    const found = exercise(step);
    if (!found) continue;
    const task = { name: found.name, title: step.title };
    const section = page.sections.at(-1);
    if (section) section.tasks.push({ ...task, section: section.id });
    else page.opening.push(task);
  }
  return page;
}

function anchor(title: string, n: number, taken: Set<string>): string {
  const base =
    title
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `s${n}`;
  let id = base;
  for (let i = 2; taken.has(id); i++) id = `${base}-${i}`;
  taken.add(id);
  return id;
}
