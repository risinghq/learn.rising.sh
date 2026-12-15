import type { Card, Outline } from "./types";

/**
 * The `llms.txt` of the site (https://llmstxt.org): what it teaches and where
 * each lesson is, in the order a course teaches it. Cards give the order of
 * courses; an outline gives its units and lessons.
 */
export function llmsText(origin: string, cards: Card[], outlines: Outline[]) {
  const bySlug = new Map(outlines.map((item) => [item.slug, item]));
  const courses = cards
    .map((card) => bySlug.get(card.slug))
    .filter((item) => item !== undefined)
    .map((course) => {
      const titles = new Map(course.lessons.map((item) => [item.id, item]));
      const units = course.units.map((unit) => {
        const lessons = unit.lessons
          .map((id) => titles.get(id))
          .filter((item) => item !== undefined)
          .map(
            (item) => `- [${item.title}](${origin}/${course.slug}/${item.id})`,
          );
        return [`### ${unit.title}`, "", unit.summary, "", ...lessons].join(
          "\n",
        );
      });
      return [
        `## [${course.title}](${origin}/${course.slug}/)`,
        "",
        `${course.tagline} ${course.summary}`.trim(),
        "",
        ...units.flatMap((unit) => [unit, ""]),
      ].join("\n");
    });
  return [
    "# Rising Learn",
    "",
    "> Free courses whose exercises run on your own machine. Each lesson is a page; each exercise is checked by tests with the `rising` program.",
    "",
    ...courses,
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd()
    .concat("\n");
}
