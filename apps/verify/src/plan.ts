import { LANGUAGES } from "@learn/course/languages";
import type { Pending } from "./verify";

/** Keeps each course job to a few minutes. */
const UNITS_PER_SHARD = 30;

type Environment = {
  /** Names the job, its artifact and its cache, so it holds no `:` or `/`. */
  on: string;
  /** A Linux container image the job runs in; empty on the runner itself. */
  image: string;
};

/** One CI course job. `tools` are mise install arguments, `packages` the apt packages
 * an image lacks, and `caches` one path a line. */
export type Job = Environment & {
  course: string;
  index: number;
  count: number;
  tools: string;
  packages: string;
  caches: string;
};

export type Plan = { courses: string[]; jobs: Job[] };

function environments({ checking }: Pending): Environment[] {
  const images = (checking.images ?? []).map((image) => ({
    on: image.replaceAll(/[^\w.-]+/g, "-"),
    image,
  }));
  return [{ on: "linux", image: "" }, ...images];
}

/** The pending count is the runner's own. An image runs whenever the runner has work and
 * checks the units its own ledger keys lack. */
export function plan(pending: Pending[]): Plan {
  const left = pending.filter(({ count }) => count > 0);
  return {
    courses: left.map(({ pack }) => pack.slug),
    jobs: left.flatMap((course) => {
      const { pack, count } = course;
      const { pinned, system, caches } = LANGUAGES[pack.language];
      const shards = Math.ceil(count / UNITS_PER_SHARD);
      return environments(course).flatMap((environment) =>
        Array.from({ length: shards }, (_, at) => ({
          ...environment,
          course: pack.slug,
          index: at + 1,
          count: shards,
          tools: pinned.join(" "),
          packages: [...system, ...Object.keys(pack.requires)].join(" "),
          caches: caches.join("\n"),
        })),
      );
    }),
  };
}
