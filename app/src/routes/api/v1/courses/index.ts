// The catalog: the live card of every course. `rising list` and `rising install` read it. It
// changes on every publish, so it caches for a minute only.
import type { APIHandler } from "filesystem-routing/api";
import { cards } from "../../../../server/courses";

export const GET: APIHandler = async () =>
  Response.json(await cards(), {
    headers: { "cache-control": "public, max-age=60" },
  });
