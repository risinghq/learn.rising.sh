// A file of one course revision: course.json, the archive `rising install` unpacks, or a figure
// script. A revision never changes, so the response caches forever.
import type { APIHandler } from "filesystem-routing/api";
import { revisionFile } from "../../../../../../server/courses";

const TYPES: [RegExp, string][] = [
  [/^course\.json$/, "application/json"],
  [/^course\.tar\.gz$/, "application/gzip"],
  [/^figures\/[\w-]+\.js$/, "text/javascript; charset=utf-8"],
];

export const GET: APIHandler = async (event) => {
  const { slug, rev, file } = event.params as {
    slug: string;
    rev: string;
    file: string;
  };
  const type = TYPES.find(([pattern]) => pattern.test(file))?.[1];
  if (!type || !/^[\w-]+$/.test(slug) || !/^[\w-]+$/.test(rev))
    return new Response("Not found", { status: 404 });
  return revisionFile(slug, rev, file, type);
};
