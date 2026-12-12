// The server entry of the public site. scripts/prerender.ts loads its build and writes one HTML
// file per page; this module only renders, it touches no files.
import { generateHydrationScript, renderToString } from "@solidjs/web";
import { app, catalogApp } from "./App";
import { places, type Card, type Course } from "./course";
import { catalog } from "./words";

/** One page as the prerender writes it: the app's HTML and what goes in `<head>`. */
export type Rendered = {
  lang: string;
  title: string;
  description: string;
  head: string;
  body: string;
};

/** Where a page of a course lives, relative to the course: "/" or "/<lesson>/<n>". */
export type CoursePage = { path: string; title: string };

export function coursePages(course: Course): CoursePage[] {
  return [
    { path: "/", title: course.title },
    ...places(course).map((place) => ({
      path: `/${place.lesson.id}/${place.n}`,
      title: `${place.lesson.steps[place.n - 1]!.title} · ${course.title}`,
    })),
  ];
}

function rendered(
  root: () => unknown,
  page: Omit<Rendered, "head" | "body">,
): Rendered {
  let head = "";
  const body = renderToString(root, { onHead: (html) => (head = html) });
  return { ...page, head: head + generateHydrationScript(), body };
}

export function renderCourse(course: Course, page: CoursePage): Rendered {
  const base = `/${course.slug}`;
  return rendered(
    app({ course, base, local: false, url: `${base}${page.path}` }),
    {
      lang: course.lang,
      title: page.title,
      description: course.summary,
    },
  );
}

export function renderCatalog(cards: Card[]): Rendered {
  return rendered(catalogApp(cards), {
    lang: "es",
    title: "rising",
    description: catalog.lead,
  });
}
