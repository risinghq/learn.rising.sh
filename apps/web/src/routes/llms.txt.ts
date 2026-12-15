import type { APIHandler } from "filesystem-routing/api";
import { llmsText } from "@learn/course/llms";
import { ORIGIN } from "@learn/course/site";
import { cards, liveOutline } from "../server/courses";

export const GET: APIHandler = async () => {
  const live = await cards();
  const found = await Promise.all(live.map((item) => liveOutline(item.slug)));
  const outlines = found.filter((item) => item !== undefined);
  return new Response(llmsText(ORIGIN, live, outlines), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
};
