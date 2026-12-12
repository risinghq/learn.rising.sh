// Compile every course into the layout of the course bucket, or as `rising` installs it.
//
//   bun packages/course/src/build.ts COURSES_DIR OUT_DIR
//   bun packages/course/src/build.ts --installed COURSES_DIR OUT_DIR
//
// The bucket layout is one immutable folder per revision and one mutable index:
//
//   courses/<slug>/<revision>/course.json     what the pages read
//   courses/<slug>/<revision>/course.tar.gz   what `rising` installs
//   courses/<slug>/<revision>/figures/*.js    the lessons' figure scripts
//   courses/index.json                        one card per course, naming its live revision
//
// A revision hashes everything its archive carries, so a published folder never changes and an
// unchanged course publishes nothing. The publisher writes the index last.
//
// With --installed, OUT/<slug>/ holds each course unpacked, as `rising` installs it from the
// archive. RISING_COURSES points at that folder to read and pull the working tree's courses.

import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { archive, members, mode, revision, type File } from "./bundle";
import { card, compile } from "./compile";
import type { Card, Course } from "./types";

type Built = { course: Course; files: File[] };

function write(path: string, data: string | Uint8Array) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}

function folders(courses: string): string[] {
  return readdirSync(courses)
    .toSorted()
    .map((name) => join(courses, name))
    .filter((folder) => existsSync(join(folder, "course.toml")));
}

function courseJson(course: Course): File {
  return {
    path: "course.json",
    body: new TextEncoder().encode(JSON.stringify(course)),
  };
}

/**
 * A course compiled at its revision, and the files its archive carries, course.json included.
 *
 * The revision hashes course.json too, compiled without its own revision, so a change to the
 * compiler gives every course a new revision and the publisher uploads it again.
 */
export function learner(folder: string): Built {
  const files = members(folder);
  const draft = compile(folder, "");
  const course = {
    ...draft,
    revision: revision([...files, courseJson(draft)]),
  };
  return { course, files: [...files, courseJson(course)] };
}

/** One object of the bucket: its key and body. */
export type BucketObject = { key: string; body: Uint8Array };

/** One revision of a course as bucket objects, which never change once published. */
export type Revision = { card: Card; objects: BucketObject[] };

export const INDEX_KEY = "courses/index.json";

/** Every course in COURSES_DIR at its current revision. */
export function revisions(courses: string): Revision[] {
  return folders(courses).map((folder) => {
    const { course, files } = learner(folder);
    const dir = `courses/${course.slug}/${course.revision}`;
    const objects = [
      { key: `${dir}/course.tar.gz`, body: archive(files) },
      ...files
        .filter(
          (file) =>
            file.path === "course.json" || file.path.startsWith("figures/"),
        )
        .map((file) => ({ key: `${dir}/${file.path}`, body: file.body })),
    ];
    return { card: card(course), objects };
  });
}

/** The index object that makes these revisions live. */
export function index(live: Revision[]): BucketObject {
  const cards = live.map((item) => item.card);
  return {
    key: INDEX_KEY,
    body: new TextEncoder().encode(JSON.stringify(cards)),
  };
}

export function build(courses: string, out: string) {
  const live = revisions(courses);
  for (const object of [...live.flatMap((item) => item.objects), index(live)])
    write(join(out, object.key), object.body);
}

export function installed(courses: string, out: string) {
  for (const folder of folders(courses)) {
    const { course, files } = learner(folder);
    rmSync(join(out, course.slug), { recursive: true, force: true });
    for (const file of files) {
      const path = join(out, course.slug, file.path);
      write(path, file.body);
      chmodSync(path, mode(file.path));
    }
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const unpack = args[0] === "--installed";
  const [courses, out] = unpack ? args.slice(1) : args;
  if (!courses || !out) {
    console.error(
      "usage: bun packages/course/src/build.ts [--installed] COURSES_DIR OUT_DIR",
    );
    process.exit(2);
  }
  (unpack ? installed : build)(courses, out);
}
