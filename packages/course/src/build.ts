import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { members, PACK_PARTS, revision } from "./bundle";
import { pack, type File } from "./tar";
import { card, compile, compilePack } from "./compile";
import type { Card, Course, Pack } from "./types";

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

function json(path: string, value: unknown): File {
  return { path, body: new TextEncoder().encode(JSON.stringify(value)) };
}

/** A revision hashes its compiled JSON too, so a compiler change republishes. */
function revised<T extends { revision: string }>(
  draft: T,
  path: string,
  files: File[],
): { value: T; files: File[] } {
  const value = { ...draft, revision: revision([...files, json(path, draft)]) };
  return { value, files: [...files, json(path, value)] };
}

/** What `rising` downloads: the exercises, their runtime and support code. */
export function exercisePack(folder: string): { pack: Pack; files: File[] } {
  const built = revised(
    compilePack(folder, ""),
    "course.json",
    members(folder, PACK_PARTS),
  );
  return { pack: built.value, files: built.files };
}

/** What the site serves: the pages and their figures. */
export function siteContent(folder: string): {
  course: Course;
  files: File[];
} {
  const built = revised(
    compile(folder, ""),
    "content.json",
    members(folder, ["figures"]),
  );
  return { course: built.value, files: built.files };
}

export type BucketObject = { key: string; body: Uint8Array };

/** A bucket folder whose objects never change once written. */
export type Folder = { dir: string; objects: BucketObject[] };

export type Revision = { card: Card; folders: Folder[] };

export const INDEX_KEY = "courses/index.json";

function bucketFolder(dir: string, files: File[]): Folder {
  return {
    dir,
    objects: files.map((file) => ({
      key: `${dir}/${file.path}`,
      body: file.body,
    })),
  };
}

export function revisions(courses: string): Revision[] {
  return folders(courses).map((source) => {
    const exercises = exercisePack(source);
    const site = siteContent(source);
    const slug = exercises.pack.slug;
    const download = [
      { path: "course.tar.gz", body: pack(exercises.files) },
      json("course.json", exercises.pack),
    ];
    return {
      card: card(site.course, exercises.pack),
      folders: [
        bucketFolder(`courses/${slug}/${exercises.pack.revision}`, download),
        bucketFolder(`courses/${slug}/${site.course.revision}`, site.files),
      ],
    };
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
  const objects = live.flatMap((item) =>
    item.folders.flatMap((each) => each.objects),
  );
  for (const object of [...objects, index(live)])
    write(join(out, object.key), object.body);
}

export function installed(courses: string, out: string) {
  for (const source of folders(courses)) {
    const { pack: manifest, files } = exercisePack(source);
    rmSync(join(out, manifest.slug), { recursive: true, force: true });
    for (const file of files)
      write(join(out, manifest.slug, file.path), file.body);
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
