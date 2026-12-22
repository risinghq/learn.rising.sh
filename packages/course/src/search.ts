import { courseHref, exerciseHref, lessonHref } from "./addresses";
import type { Block } from "./blocks";
import { lessonPage } from "./page";
import { plain } from "./summary";
import type { Course, Lesson } from "./types";

export type Hit = {
  kind: "course" | "lesson" | "section" | "exercise";
  title: string;
  /** Where it sits: the course for a lesson, the lesson for a section or an exercise. */
  place: string;
  course: string;
  href: string;
  /** The words a section sets in code, such as the commands it teaches. */
  terms?: string;
};

function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** Numbers and commit hashes that start with a digit stay out: nobody searches for them. */
function codeWords(blocks: readonly Block[]): string {
  const found = blocks
    .flatMap((block) => (block.kind === "prose" ? [block.html] : []))
    .flatMap((html) => html.match(/<code[\s\S]*?<\/code>/g) ?? [])
    .flatMap((code) => words(plain(code)))
    .filter((word) => /^\p{L}./u.test(word));
  return [...new Set(found)].join(" ");
}

function lessonEntries(course: Course, lesson: Lesson): Hit[] {
  const page = lessonPage(lesson);
  const href = lessonHref(course.slug, lesson.id);
  const place = `${course.title} · ${lesson.title}`;
  const tasks = [
    ...page.opening,
    ...page.sections.flatMap((section) => section.tasks),
  ];
  return [
    {
      kind: "lesson",
      title: lesson.title,
      place: course.title,
      course: course.slug,
      href,
    },
    ...page.sections.map((section) => ({
      kind: "section" as const,
      title: section.title,
      place,
      course: course.slug,
      href: `${href}#${section.id}`,
      terms: codeWords(section.blocks),
    })),
    ...tasks.map((task) => ({
      kind: "exercise" as const,
      title: task.title,
      place,
      course: course.slug,
      href: exerciseHref(course.slug, lesson.id, task.name),
    })),
  ];
}

/** Every course, lesson, section and exercise the site can open. */
export function searchEntries(courses: readonly Course[]): Hit[] {
  return courses.flatMap((course) => [
    {
      kind: "course" as const,
      title: course.title,
      place: course.tagline,
      course: course.slug,
      href: courseHref(course.slug),
    },
    ...course.lessons.flatMap((lesson) => lessonEntries(course, lesson)),
  ]);
}

const WEIGHT = { course: 4, lesson: 3, section: 2, exercise: 1 } as const;

/**
 * Every word of the query must start a word of the title or of the terms, or sit inside the
 * place. Titles outrank terms, terms outrank places, and a tie goes to the larger kind.
 */
export function rank(hits: readonly Hit[], query: string, limit = 12): Hit[] {
  const wanted = words(query);
  if (wanted.length === 0) return [];
  const scored: { hit: Hit; score: number }[] = [];
  for (const hit of hits) {
    const title = words(hit.title);
    const terms = ` ${hit.terms ?? ""} `;
    const place = hit.place.toLowerCase();
    let score = WEIGHT[hit.kind];
    let fits = true;
    for (const word of wanted) {
      const at = title.findIndex((candidate) => candidate.startsWith(word));
      if (at >= 0) score += title[at] === word ? 12 : 8;
      else if (terms.includes(` ${word} `)) score += 5;
      else if (terms.includes(` ${word}`)) score += 3;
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
