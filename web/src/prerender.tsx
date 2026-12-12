// The server entry of the public site. scripts/prerender.ts loads its build and writes one HTML
// file per page; this module only renders, it touches no files.
import { generateHydrationScript, renderToString } from "@solidjs/web";
import { app, catalogApp } from "./App";
import { tasks, type Card, type Course } from "./course";
import { THEME_SCRIPT } from "./theme";
import { catalog } from "./words";

/** One page as the prerender writes it: the app's HTML and what goes in `<head>`. */
export type Rendered = {
  lang: string;
  title: string;
  description: string;
  head: string;
  body: string;
};

/** Where a page of a course lives, relative to the course: "/", "/<lesson>" or "/<lesson>/<exercise>". */
export type CoursePage = { path: string; title: string };

export function coursePages(course: Course): CoursePage[] {
  const titled = (title: string) =>
    `${title.replaceAll("`", "")} · ${course.title}`;
  return [
    { path: "/", title: course.title },
    ...course.lessons.flatMap((item) => [
      { path: `/${item.id}`, title: titled(item.title) },
      ...tasks(item).map((task) => ({
        path: `/${item.id}/${task.exercise.name}`,
        title: titled(task.title),
      })),
    ]),
  ];
}

function rendered(
  root: () => unknown,
  page: Omit<Rendered, "head" | "body">,
): Rendered {
  let head = "";
  const body = renderToString(root, { onHead: (html) => (head = html) });
  // The theme script runs before the first paint, so a stored theme never flashes.
  return {
    ...page,
    head: `<script>${THEME_SCRIPT}</script>${head}${generateHydrationScript()}`,
    body,
  };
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
    description: catalog.description,
  });
}
