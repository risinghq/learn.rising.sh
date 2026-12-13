import { LANGUAGES } from "@learn/course/languages";
import type { Pending } from "./verify";

/** Keeps each course job to a few minutes. */
const UNITS_PER_SHARD = 30;

/** One CI course job: `tools` are the mise install arguments, `caches` one path a line. */
export type Job = {
  course: string;
  index: number;
  count: number;
  tools: string;
  caches: string;
};

export type Plan = { courses: string[]; jobs: Job[] };

export function plan(pending: Pending[]): Plan {
  const left = pending.filter(({ count }) => count > 0);
  return {
    courses: left.map(({ slug }) => slug),
    jobs: left.flatMap(({ slug, language, count }) => {
      const { pinned, caches } = LANGUAGES[language];
      const shards = Math.ceil(count / UNITS_PER_SHARD);
      return Array.from({ length: shards }, (_, at) => ({
        course: slug,
        index: at + 1,
        count: shards,
        tools: pinned.join(" "),
        caches: caches.join("\n"),
      }));
    }),
  };
}
