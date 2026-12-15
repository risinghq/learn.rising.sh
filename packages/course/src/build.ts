import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { members, PACK_PARTS, revision, solutions } from "./bundle";
import { pack, type File } from "./tar";
import { card, compile, compilePack } from "./compile";
import {
  CONTENT,
  contentType,
  folderKey,
  INDEX_KEY,
  PACK_ARCHIVE,
  PACK_MANIFEST,
} from "./layout";
import { Syllabus } from "./syllabus";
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

/** The pack's course.json carries the task and hints, so their sources stay out. */
const SHEET = /^exercises\/[^/]+\/(readme|hints)\.md$/;

/** What `rising` downloads: the exercises, their runtime and support code. */
export function exercisePack(found: Syllabus): { pack: Pack; files: File[] } {
  const built = revised(compilePack(found, ""), PACK_MANIFEST, [
    ...members(found.folder, PACK_PARTS).filter(
      (file) => !SHEET.test(file.path),
    ),
    ...solutions(found.folder, found.manifest.language),
  ]);
  return { pack: built.value, files: built.files };
}

/** What the site serves: the pages, their figures and the course's art. */
export function siteContent(found: Syllabus): {
  course: Course;
  files: File[];
} {
  const built = revised(
    compile(found, ""),
    CONTENT,
    members(found.folder, ["figures", "art"]),
  );
  return { course: built.value, files: built.files };
}

export type BucketObject = { key: string; type: string; body: Uint8Array };

/** A bucket folder whose objects never change once written. */
export type Folder = { dir: string; objects: BucketObject[] };

export type Revision = { card: Card; folders: Folder[] };

function served(file: File): string {
  const type = contentType(file.path);
  if (!type) throw new Error(`the site does not serve ${file.path}`);
  return type;
}

function bucketFolder(dir: string, files: File[]): Folder {
  return {
    dir,
    objects: files.map((file) => ({
      key: `${dir}/${file.path}`,
      type: served(file),
      body: file.body,
    })),
  };
}

export function revisions(courses: string): Revision[] {
  return folders(courses).map((source) => {
    const found = new Syllabus(source);
    const exercises = exercisePack(found);
    const site = siteContent(found);
    const slug = exercises.pack.slug;
    const download = [
      { path: PACK_ARCHIVE, body: pack(exercises.files) },
      json(PACK_MANIFEST, exercises.pack),
    ];
    return {
      card: card(site.course, exercises.pack),
      folders: [
        bucketFolder(folderKey(slug, exercises.pack.revision), download),
        bucketFolder(folderKey(slug, site.course.revision), site.files),
      ],
    };
  });
}

export function index(live: Revision[]): BucketObject {
  const cards = live.map((item) => item.card);
  return {
    key: INDEX_KEY,
    type: "application/json",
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

/** Writes the course at `source` into `out` as `rising` installs it. */
export function install(source: string, out: string): Pack {
  const { pack: manifest, files } = exercisePack(new Syllabus(source));
  rmSync(join(out, manifest.slug), { recursive: true, force: true });
  for (const file of files)
    write(join(out, manifest.slug, file.path), file.body);
  return manifest;
}

export function installed(courses: string, out: string) {
  for (const source of folders(courses)) install(source, out);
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
