import { blocks, type Block } from "./blocks";
import { runtimeRevision } from "./bundle";
import { still } from "./figures";
import { PACK_FORMAT } from "./layout";
import { plain, prime, render } from "./markdown";
import { questions } from "./page";
import { Syllabus, type Step as Source } from "./syllabus";
import type { Card, Course, Lesson, Pack, Step } from "./types";

function drawn(course: Syllabus, block: Block): Block {
  if (block.kind !== "figure") return block;
  return { ...block, still: still(course.folder, block.name) };
}

function step(course: Syllabus, item: Source): Step {
  if (!("exercise" in item))
    return {
      title: item.title,
      blocks: blocks(item.text).map((block) => drawn(course, block)),
    };
  const name = item.exercise;
  return {
    title: item.title,
    exercise: {
      name,
      task: render(course.task(name)),
      hints: course.hints(name).map(render),
    },
  };
}

const MINUTES_PER_LESSON = 5;
const MINUTES_PER_EXERCISE = 10;

/** Reading time per lesson plus working time per exercise, unless the author gave hours. */
function minutesOf(found: Syllabus): number {
  if (found.manifest.hours !== undefined) return found.manifest.hours * 60;
  const steps = [...found.plan.values()].flat();
  const exercises = steps.filter((item) => "exercise" in item).length;
  return (
    found.plan.size * MINUTES_PER_LESSON + exercises * MINUTES_PER_EXERCISE
  );
}

function sourceTexts(found: Syllabus): string[] {
  return [...found.plan.values()]
    .flat()
    .flatMap((item) =>
      "exercise" in item
        ? [found.task(item.exercise)].concat(found.hints(item.exercise))
        : [item.text],
    );
}

export function compile(found: Syllabus, revision: string): Course {
  const { manifest } = found;
  prime(sourceTexts(found));
  const compiled = [...found.plan].map(([stem, items]) =>
    lesson(found, stem, items),
  );
  requireUniqueQuestions(compiled);
  return {
    slug: found.slug,
    revision,
    title: manifest.title,
    language: manifest.language,
    level: manifest.level,
    minutes: minutesOf(found),
    tagline: manifest.tagline ?? "",
    summary: manifest.summary ?? "",
    art: manifest.art ?? null,
    video: manifest.video ?? null,
    authors: (manifest.authors ?? []).map(({ name, role, url }) => ({
      name,
      role: role ?? "Written by",
      url: url ?? null,
    })),
    units: manifest.units.map(({ title, summary, art, remember, lessons }) => ({
      title,
      summary: summary ?? "",
      art: art ?? null,
      remember: remember ?? [],
      lessons,
    })),
    lessons: compiled,
    figures: found.figures,
  };
}

/** A saved answer follows its question's id to another lesson, so a course uses each id once. */
function requireUniqueQuestions(lessons: Lesson[]) {
  const asked = new Map<string, string>();
  for (const item of lessons)
    for (const id of questions(item)) {
      const first = asked.get(id);
      if (first)
        throw new Error(
          `two written questions share the id ${id}, in ${first} and ${item.id}`,
        );
      asked.set(id, item.id);
    }
}

/** Compiles a lesson. An error names the file it came from. */
function lesson(found: Syllabus, stem: string, items: Source[]): Lesson {
  try {
    const steps = items.map((item) => step(found, item));
    return { id: stem, title: found.lessonTitle(stem), steps };
  } catch (error) {
    const where = `${found.slug}/lessons/${stem}.md`;
    throw new Error(`${where}: ${(error as Error).message}`, { cause: error });
  }
}

export function compilePack(found: Syllabus, revision: string): Pack {
  const { manifest } = found;
  prime(sourceTexts(found));
  return {
    format: PACK_FORMAT,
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
          task: plain(found.task(name)),
          hints: found.hints(name).map(plain),
        })),
    ),
    requires: manifest.requires ?? {},
    runtime: runtimeRevision(found.folder),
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
    language: course.language,
    art: course.art,
    first: first ? { id: first.id, title: first.title } : null,
    lessons: course.lessons.length,
    exercises: pack.exercises.length,
  };
}
