import { Errored } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Catalog } from "./Catalog";
import type { Card, Course } from "./course";
import { LocalReader, PublicReader } from "./reader";
import { courseRouter } from "./routes";
import { words } from "./words";

export type AppOptions = {
  course: Course;
  /** "" locally, "/<slug>" on the public site. */
  base: string;
  /** Whether progress streams from `rising read`. */
  local: boolean;
  /** The page a server render is for; the browser reads its own location. */
  url?: string;
};

/**
 * The root of one course's screens, for `render`, `hydrate` or `renderToString`. The server and
 * the browser must build the same tree, so both get it from here.
 */
export function app(options: AppOptions): () => JSX.Element {
  const Router = courseRouter(options.base);
  const Reader = options.local ? LocalReader : PublicReader;
  const failed = words[options.course.lang].failed;
  return () => (
    <Errored fallback={<p class="failed">{failed}</p>}>
      <Reader course={options.course} base={options.base}>
        <Router url={options.url} />
      </Reader>
    </Errored>
  );
}

/** The root of the public home page, which lists every course. */
export function catalogApp(cards: Card[]): () => JSX.Element {
  return () => <Catalog cards={cards} />;
}
