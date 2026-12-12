// Compile every course for the site and the CLI.
//
//   bun packages/course/src/build.ts COURSES_DIR OUT_DIR
//   bun packages/course/src/build.ts --installed COURSES_DIR OUT_DIR
//
// For each course with lessons: OUT/<slug>/course.json and its figures, and a card in
// OUT/courses.json. For every course: the archive `rising` downloads, OUT/courses/<slug>.tar.gz,
// and its line in OUT/courses/index.json.
//
// With --installed, OUT/<slug>/ holds each course unpacked, as `rising` installs it from the
// archive. RISING_COURSES points at that folder to read and pull the working tree's courses.

import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { archive, members, mode, revision, type File } from "./bundle";
import { card, compile } from "./compile";
import { Syllabus } from "./syllabus";
import type { Card, Course } from "./types";

type Learner = {
  slug: string;
  revision: string;
  title: string;
  lang: string;
  /** What the archive carries: the course's files and, for a course with lessons, course.json. */
  files: File[];
  course?: Course;
};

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

function learner(folder: string): Learner {
  const files = members(folder);
  const rev = revision(files);
  const { slug, manifest } = new Syllabus(folder);
  const found: Learner = {
    slug,
    revision: rev,
    title: manifest.title,
    lang: manifest.lang,
    files,
  };
  if (existsSync(join(folder, "lessons"))) {
    found.course = compile(folder, rev);
    const json = new TextEncoder().encode(JSON.stringify(found.course));
    found.files = [...files, { path: "course.json", body: json }];
  }
  return found;
}

export function build(courses: string, out: string) {
  const cards: Card[] = [];
  const index: Pick<Learner, "slug" | "revision" | "title" | "lang">[] = [];
  for (const folder of folders(courses)) {
    const { files, course, ...line } = learner(folder);
    if (course) {
      write(join(out, line.slug, "course.json"), JSON.stringify(course));
      if (existsSync(join(folder, "figures")))
        cpSync(join(folder, "figures"), join(out, line.slug, "figures"), {
          recursive: true,
        });
      cards.push(card(course));
    }
    write(join(out, "courses", `${line.slug}.tar.gz`), archive(files));
    index.push(line);
  }
  write(join(out, "courses.json"), JSON.stringify(cards));
  write(join(out, "courses", "index.json"), JSON.stringify(index));
}

export function installed(courses: string, out: string) {
  for (const folder of folders(courses)) {
    const { slug, files } = learner(folder);
    rmSync(join(out, slug), { recursive: true, force: true });
    for (const file of files) {
      const path = join(out, slug, file.path);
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
