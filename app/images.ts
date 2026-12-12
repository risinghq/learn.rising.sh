// The runner's images: one per course whose runtime is a uv lock, built by
// runner/python.Dockerfile. The key, <course>-<runtime hash>, is the name the Grader starts
// (src/server/grader.ts), so a new lock deploys a new image and a revision still on the old lock
// keeps its own. Paths are relative to this folder, as cloudflare.config.ts reads them.
//
// `bun app/images.ts` prints each key with its build arguments, for runner/image.sh.

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { environment } from "@learn/course/bundle";

const COURSES = fileURLToPath(new URL("../courses", import.meta.url));

export type Image = {
  dockerfile: string;
  buildContext: string;
  buildVars: { COURSE: string; RUNTIME: string };
};

export function images(): Record<string, Image> {
  const found: Record<string, Image> = {};
  for (const course of readdirSync(COURSES).toSorted()) {
    const folder = join(COURSES, course);
    if (!existsSync(join(folder, "course.toml"))) continue;
    const runtime = environment(folder);
    if (runtime === null) continue;
    found[`${course}-${runtime}`] = {
      dockerfile: "../runner/python.Dockerfile",
      buildContext: "..",
      buildVars: { COURSE: course, RUNTIME: runtime },
    };
  }
  return found;
}

if (import.meta.main) {
  for (const [key, image] of Object.entries(images())) {
    console.log(key, image.buildVars.COURSE, image.buildVars.RUNTIME);
  }
}
