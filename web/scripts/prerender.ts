// Writes the public site's HTML into the Vite build of the public entries.
//
//   bun scripts/prerender.ts DIST REVISION
//
// DIST holds the build (`vite build --mode public`) and the compiled courses
// (packages/course/src/build.ts). The server bundle comes from `vite build --ssr src/prerender.tsx`
// in web/.ssr. Every page names REVISION in `<meta name="revision">`; the deploy's smoke check
// looks for it on / and /<slug>/.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "vite";
import type { Card, Course } from "../src/course";
import type { Rendered } from "../src/prerender";

const [dist, revision] = process.argv.slice(2);
if (!dist || !revision) {
  console.error("usage: bun scripts/prerender.ts DIST REVISION");
  process.exit(2);
}

const ssr: typeof import("../src/prerender") = await import(
  pathToFileURL(join(import.meta.dirname, "../.ssr/prerender.js")).href
);
const manifest: Manifest = readJson(join(dist, ".vite/manifest.json"));

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function escape(text: string): string {
  return text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** The stylesheet and script tags of one entry, with its shared chunks preloaded. */
function assets(entry: string): string {
  const chunk = manifest[entry];
  if (!chunk) throw new Error(`${entry} is not in the Vite manifest`);
  const css = new Set<string>();
  const preload = new Set<string>();
  const pending = [entry];
  const seen = new Set<string>();
  while (pending.length > 0) {
    const key = pending.pop()!;
    if (seen.has(key)) continue;
    seen.add(key);
    const item = manifest[key]!;
    for (const file of item.css ?? []) css.add(file);
    if (key !== entry) preload.add(item.file);
    pending.push(...(item.imports ?? []));
  }
  return [
    ...[...css].map((file) => `<link rel="stylesheet" href="/${file}">`),
    ...[...preload].map((file) => `<link rel="modulepreload" href="/${file}">`),
    `<script type="module" src="/${chunk.file}"></script>`,
  ].join("\n    ");
}

function document(page: Rendered, entry: string): string {
  return `<!doctype html>
<html lang="${page.lang}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="revision" content="${escape(revision!)}">
    <title>${escape(page.title)}</title>
    <meta name="description" content="${escape(page.description)}">
    ${page.head}
    ${assets(entry)}
  </head>
  <body>
    <div id="app">${page.body}</div>
  </body>
</html>
`;
}

function write(path: string, html: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

const cards: Card[] = readJson(join(dist, "courses.json"));
write(
  join(dist, "index.html"),
  document(ssr.renderCatalog(cards), "src/entries/catalog.tsx"),
);
let count = 1;
for (const card of cards) {
  const course: Course = readJson(join(dist, card.slug, "course.json"));
  for (const page of ssr.coursePages(course)) {
    const file =
      page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;
    write(
      join(dist, card.slug, file),
      document(ssr.renderCourse(course, page), "src/entries/public.tsx"),
    );
    count += 1;
  }
}
console.log(`prerender: ${count} pages in ${dist}`);
