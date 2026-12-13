import type { APIHandler } from "filesystem-routing/api";
import { contentType } from "@learn/course/layout";
import { revisionFile } from "../../../../../../server/courses";

export const GET: APIHandler = async (event) => {
  const { slug, rev, file } = event.params as {
    slug: string;
    rev: string;
    file: string;
  };
  const type = contentType(file);
  if (!type || !/^[\w-]+$/.test(slug) || !/^[\w-]+$/.test(rev))
    return new Response("Not found", { status: 404 });
  return revisionFile(slug, rev, file, type);
};
