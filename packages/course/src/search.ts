import { courseHref, exerciseHref, lessonHref } from "./addresses";
import type { Outline } from "./types";

export type Hit = {
  kind: "course" | "lesson" | "exercise";
  title: string;
  /** Where it sits: the course for a lesson, the lesson for an exercise. */
  place: string;
  course: string;
  href: string;
};

/** Every course, lesson and exercise the site can open, by title. */
export function searchEntries(outlines: readonly Outline[]): Hit[] {
  return outlines.flatMap((item) => [
    {
      kind: "course" as const,
      title: item.title,
      place: item.tagline,
      course: item.slug,
      href: courseHref(item.slug),
    },
    ...item.lessons.flatMap((lesson) => [
      {
        kind: "lesson" as const,
        title: lesson.title,
        place: item.title,
        course: item.slug,
        href: lessonHref(item.slug, lesson.id),
      },
      ...lesson.tasks.map((task) => ({
        kind: "exercise" as const,
        title: task.title,
        place: `${item.title} · ${lesson.title}`,
        course: item.slug,
        href: exerciseHref(item.slug, lesson.id, task.name),
      })),
    ]),
  ]);
}

const WEIGHT = { course: 3, lesson: 2, exercise: 1 } as const;

function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/**
 * Every word of the query must start a word of the title, or sit inside the place. Title
 * matches outrank place matches, and a course outranks a lesson outranks an exercise.
 */
export function rank(hits: readonly Hit[], query: string, limit = 12): Hit[] {
  const wanted = words(query);
  if (wanted.length === 0) return [];
  const scored: { hit: Hit; score: number }[] = [];
  for (const hit of hits) {
    const title = words(hit.title);
    const place = hit.place.toLowerCase();
    let score = WEIGHT[hit.kind];
    let fits = true;
    for (const word of wanted) {
      const at = title.findIndex((candidate) => candidate.startsWith(word));
      if (at >= 0) score += title[at] === word ? 12 : 8;
      else if (place.includes(word)) score += 2;
      else fits = false;
    }
    if (fits && hit.title.toLowerCase().startsWith(wanted.join(" ")))
      score += 10;
    if (fits) scored.push({ hit, score });
  }
  return scored
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.hit);
}
