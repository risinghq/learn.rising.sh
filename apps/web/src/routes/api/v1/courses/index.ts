import type { APIHandler } from "filesystem-routing/api";
import { cards } from "../../../../server/courses";

export const GET: APIHandler = async () =>
  Response.json(await cards(), {
    headers: { "cache-control": "public, max-age=60" },
  });
