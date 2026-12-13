import { LANGUAGES } from "@learn/course/languages";
import type { Platform } from "@learn/course/syllabus";
import type { Pending } from "./verify";

/** Keeps each course job to a few minutes. */
const UNITS_PER_SHARD = 30;

type Environment = {
  /** Names the job, its artifact and its cache, so it holds no `:` or `/`. */
  on: string;
  runner: string;
  /** A Linux container image the job runs in; empty on the runner itself. */
  image: string;
  /** Which `rising` build the job grades with. */
  binary: "linux" | "macos";
};

const RUNNERS: Record<Platform, Environment> = {
  linux: { on: "linux", runner: "ubuntu-latest", image: "", binary: "linux" },
  macos: { on: "macos", runner: "macos-latest", image: "", binary: "macos" },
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
    runner: "ubuntu-latest",
    image,
    binary: "linux" as const,
  }));
  return [
    ...(checking.platforms ?? ["linux"]).map((p) => RUNNERS[p]),
    ...images,
  ];
}

/** The pending count is Linux's. Another environment runs whenever Linux has work and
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
