// A course folder as the data every page and client shows: `course.json` (types.ts). Everything
// here is content: no progress, no interface words, no links.

import { environment } from "./bundle";
import { render } from "./markdown";
import {
  lines,
  short,
  Syllabus,
  unnumbered,
  type Step as Source,
} from "./syllabus";
import type { Card, Course, Step } from "./types";

/**
 * The top-level bullets of a hints file, one hint each, so a page can show one at a time. A hints
 * file is a heading and a list; a file without a list is one hint.
 */
export function hintItems(text: string): string[] {
  const items: string[][] = [];
  for (const line of lines(text)) {
    if (line.startsWith("#")) continue;
    if (line.startsWith("- ") || line.startsWith("* "))
      items.push([line.slice(2)]);
    else items.at(-1)?.push(line.trim());
  }
  if (items.length === 0) return text.trim() ? [text] : [];
  return items.map((item) => item.join("\n").trim());
}

function step(course: Syllabus, item: Source): Step {
  if (!("exercise" in item))
    return { title: item.title, html: render(item.text) };
  const name = item.exercise;
  return {
    title: item.title,
    exercise: {
      name,
      id: short(name),
      task: render(course.task(name)),
      hints: hintItems(course.hints(name)).map(render),
    },
  };
}

export function compile(folder: string, revision: string): Course {
  const found = new Syllabus(folder);
  const { manifest } = found;
  const summaries = new Map(
    manifest.modules.map((module) => [module.title, module.summary ?? ""]),
  );
  return {
    slug: found.slug,
    revision,
    title: manifest.title,
    lang: manifest.lang,
    tagline: manifest.tagline ?? "",
    summary: manifest.summary ?? "",
    units: found.units().map(({ title, lessons }) => ({
      title: unnumbered(title),
      summary: summaries.get(title) ?? "",
      lessons,
    })),
    lessons: [...found.plan].map(([stem, steps]) => ({
      id: stem,
      title: found.lessonTitle(stem),
      steps: steps.map((item) => step(found, item)),
    })),
    figures: found.figures,
    exercises: manifest.modules.flatMap((module) =>
      module.exercises.map((name) => ({
        name,
        id: short(name),
        title: found.exerciseTitle(name),
        unit: unnumbered(module.title),
      })),
    ),
    requires: manifest.requires ?? {},
    runtime: environment(folder),
  };
}

/** A course's line in the catalog. */
export function card(course: Course): Card {
  const first = course.lessons[0];
  return {
    slug: course.slug,
    revision: course.revision,
    title: course.title,
    lang: course.lang,
    tagline: course.tagline,
    first: first ? { id: first.id, title: first.title } : null,
    lessons: course.lessons.length,
    exercises: course.lessons
      .flatMap((lesson) => lesson.steps)
      .filter((item) => "exercise" in item).length,
  };
}
