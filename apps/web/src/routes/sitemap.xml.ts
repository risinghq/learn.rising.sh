import { sitemap } from "@learn/course/addresses";
import type { APIHandler } from "filesystem-routing/api";
import { outlines } from "../server/courses";

export const GET: APIHandler = async () =>
  new Response(sitemap(await outlines()), {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
