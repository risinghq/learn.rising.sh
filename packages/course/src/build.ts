import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { members, revision } from "./bundle";
import { mode, pack, type File } from "./tar";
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

/** The revision also hashes the compiled course.json, so a compiler change republishes. */
export function learner(folder: string): Built {
  const files = members(folder);
  const draft = compile(folder, "");
  const course = {
    ...draft,
    revision: revision([...files, courseJson(draft)]),
  };
  return { course, files: [...files, courseJson(course)] };
}

export type BucketObject = { key: string; body: Uint8Array };

export type Revision = { card: Card; objects: BucketObject[] };

export const INDEX_KEY = "courses/index.json";

export function revisions(courses: string): Revision[] {
  return folders(courses).map((folder) => {
    const { course, files } = learner(folder);
    const dir = `courses/${course.slug}/${course.revision}`;
    const objects = [
      { key: `${dir}/course.tar.gz`, body: pack(files) },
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
