import { ORIGIN } from "./site";
import type { Outline } from "./types";

export function courseHref(slug: string): string {
  return `/${slug}/`;
}

export function lessonHref(slug: string, id: string): string {
  return `/${slug}/${id}`;
}

export function exerciseHref(
  slug: string,
  lessonId: string,
  name: string,
): string {
  return `/${slug}/${lessonId}/${name}`;
}

/** Exercise pages stay out: each is short and its lesson links to it. */
export function sitemap(outlines: Outline[]): string {
  const paths = [
    "/",
    ...outlines.flatMap((item) => [
      courseHref(item.slug),
      ...item.lessons.map((lesson) => lessonHref(item.slug, lesson.id)),
    ]),
  ];
  const urls = paths.map((path) => `<url><loc>${ORIGIN}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

/** The course the site held when its lesson addresses named no course. */
const FIRST_COURSE = "qiskit";

/** The lesson an address of the first site asks for: `/qiskit/lesson?l=02-circuits` or `/lesson.html?l=02-circuits`. */
export function oldLesson(url: URL): { slug: string; id: string } | undefined {
  const match = /^(?:\/([^/]+))?\/lesson(?:\.html)?\/?$/.exec(url.pathname);
  const asked = url.searchParams.get("l");
  if (!match || !asked) return undefined;
  return { slug: match[1] ?? FIRST_COURSE, id: asked.replace(/^\d+-/, "") };
}

/** Old ids that are gone, or were Spanish, lead to their course. */
export function newAddress(
  old: { slug: string; id: string },
  outline: Outline | undefined,
): string {
  if (!outline) return "/";
  return outline.lessons.some((lesson) => lesson.id === old.id)
    ? lessonHref(outline.slug, old.id)
    : courseHref(outline.slug);
}
