import { runtimeRevision } from "./bundle";
import { render } from "./markdown";
import { lines, Syllabus, type Step as Source } from "./syllabus";
import type { Card, Course, Pack, Step } from "./types";

/** The top-level bullets of a hints file, one hint each; a file without a list is one hint. */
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
      task: render(course.task(name)),
      hints: hintItems(course.hints(name)).map(render),
    },
  };
}

export function compile(folder: string, revision: string): Course {
  const found = new Syllabus(folder);
  const { manifest } = found;
  return {
    slug: found.slug,
    revision,
    title: manifest.title,
    language: manifest.language,
    tagline: manifest.tagline ?? "",
    summary: manifest.summary ?? "",
    units: manifest.units.map(({ title, summary, lessons }) => ({
      title,
      summary: summary ?? "",
      lessons,
    })),
    lessons: [...found.plan].map(([stem, steps]) => ({
      id: stem,
      title: found.lessonTitle(stem),
      steps: steps.map((item) => step(found, item)),
    })),
    figures: found.figures,
  };
}

export function compilePack(folder: string, revision: string): Pack {
  const found = new Syllabus(folder);
  const { manifest } = found;
  return {
    slug: found.slug,
    revision,
    title: manifest.title,
    language: manifest.language,
    exercises: manifest.units.flatMap((unit) =>
      unit.lessons
        .flatMap((stem) => found.exercisesOf(stem))
        .map((name) => ({
          name,
          title: found.exerciseTitle(name),
          unit: unit.title,
        })),
    ),
    requires: manifest.requires ?? {},
    runtime: runtimeRevision(folder),
  };
}

export function card(course: Course, pack: Pack): Card {
  const first = course.lessons[0];
  return {
    slug: course.slug,
    pack: pack.revision,
    content: course.revision,
    title: course.title,
    tagline: course.tagline,
    first: first ? { id: first.id, title: first.title } : null,
    lessons: course.lessons.length,
    exercises: pack.exercises.length,
  };
}
