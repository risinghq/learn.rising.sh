// Course revisions on this machine. A revision never changes once published, so a downloaded one
// is kept as it is and read offline. RISING_COURSES names a folder of unpacked courses, as
// `bun packages/course/src/build.ts --installed` writes them; `rising` reads it and never
// downloads into it.

import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
} from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import type { Card } from "@learn/course/types";
import { load, type Course } from "./course";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { say, userLang } from "./messages";
import { call, json, refused } from "./site";
import { unpack } from "./tar";

export function localCourses(): string | undefined {
  return process.env.RISING_COURSES || undefined;
}

function revisions(slug: string): string {
  return join(dir("data"), "courses", slug);
}

function missing(slug: string): Fail {
  return new Fail(say(userLang(), "no_course", { slug }));
}

export async function catalog(): Promise<Card[]> {
  const local = localCourses();
  if (local) {
    return readdirSync(local)
      .toSorted()
      .filter((slug) => existsSync(join(local, slug, "course.json")))
      .map((slug): Card => {
        const course = load(join(local, slug));
        return {
          slug,
          revision: course.revision,
          title: course.title,
          lang: course.lang,
          tagline: "",
          first: null,
          lessons: 0,
          exercises: course.exercises.length,
        };
      });
  }
  const response = await call("/api/v1/courses");
  if (!response.ok) throw refused(response.status);
  return json<Card[]>(response);
}

/** The newest revision downloaded, for a learner who is offline. */
function newestHere(slug: string): string | undefined {
  const folder = revisions(slug);
  if (!existsSync(folder)) return undefined;
  const found = readdirSync(folder)
    .filter((rev) => existsSync(join(folder, rev, "course.json")))
    .map((rev) => ({ rev, at: statSync(join(folder, rev)).mtimeMs }))
    .toSorted((a, b) => b.at - a.at);
  return found.length > 0 ? found[0]!.rev : undefined;
}

/** The revision the site serves now, or the newest one here when the site cannot be reached. */
export async function latest(slug: string): Promise<string> {
  let cards: Card[];
  try {
    cards = await catalog();
  } catch (error) {
    const here = newestHere(slug);
    if (here !== undefined) return here;
    throw error;
  }
  const card = cards.find((one) => one.slug === slug);
  if (!card) throw missing(slug);
  return card.revision;
}

async function download(
  slug: string,
  revision: string,
  into: string,
): Promise<void> {
  const response = await call(
    `/api/v1/courses/${slug}/${revision}/course.tar.gz`,
  );
  if (response.status === 404) throw missing(slug);
  if (!response.ok) throw refused(response.status);
  const tar = gunzipSync(response.body);
  const staging = `${into}.${process.pid}`;
  rmSync(staging, { recursive: true, force: true });
  unpack(tar, staging);
  mkdirSync(revisions(slug), { recursive: true });
  try {
    renameSync(staging, into);
  } catch (error) {
    // Another `rising` unpacked the same revision first; theirs is identical.
    rmSync(staging, { recursive: true, force: true });
    if (!existsSync(join(into, "course.json"))) throw error;
  }
}

/** Course `slug` at `revision`, or at its latest revision, downloaded first when needed. */
export async function open(slug: string, revision?: string): Promise<Course> {
  const local = localCourses();
  if (local) {
    const folder = join(local, slug);
    if (!existsSync(join(folder, "course.json"))) throw missing(slug);
    return load(folder);
  }
  const rev = revision ?? (await latest(slug));
  const folder = join(revisions(slug), rev);
  if (!existsSync(join(folder, "course.json")))
    await download(slug, rev, folder);
  return load(folder);
}
