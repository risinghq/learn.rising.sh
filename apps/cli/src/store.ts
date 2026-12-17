import {
  existsSync,
  mkdirSync,
  readdirSync,
  renameSync,
  rmSync,
  statSync,
} from "node:fs";
import { join } from "node:path";
import { fileUrl, PACK_ARCHIVE, PACK_MANIFEST } from "@learn/course/layout";
import type { Card } from "@learn/course/types";
import { load, type Course } from "./course";
import { dir } from "./dirs";
import { Fail } from "./fail";
import { call, json, refused, site } from "./site";
import { unpack } from "@learn/course/tar";

export function localCourses(): string | undefined {
  return process.env.RISING_COURSES || undefined;
}

function revisions(slug: string): string {
  return join(dir("data"), "courses", slug);
}

function missing(slug: string): Fail {
  return new Fail(`${slug}: there is no course with that name.`);
}

export type Listing = Pick<Card, "slug" | "pack" | "title" | "exercises">;

export async function catalog(): Promise<Listing[]> {
  const local = localCourses();
  if (local) {
    return readdirSync(local)
      .toSorted()
      .filter((slug) => existsSync(join(local, slug, PACK_MANIFEST)))
      .map((slug) => {
        const course = load(join(local, slug));
        return {
          slug,
          pack: course.revision,
          title: course.title,
          exercises: course.exercises.length,
        };
      });
  }
  const response = await call("/api/v1/courses");
  if (!response.ok) throw refused(response.status);
  return json<Listing[]>(response);
}

function newestHere(slug: string): string | undefined {
  const folder = revisions(slug);
  if (!existsSync(folder)) return undefined;
  const found = readdirSync(folder)
    .filter((rev) => existsSync(join(folder, rev, PACK_MANIFEST)))
    .map((rev) => ({ rev, at: statSync(join(folder, rev)).mtimeMs }))
    .toSorted((a, b) => b.at - a.at);
  return found.length > 0 ? found[0]!.rev : undefined;
}

/** Offline, the newest revision already downloaded. */
export async function latest(slug: string): Promise<string> {
  let cards: Listing[];
  try {
    cards = await catalog();
  } catch (error) {
    const here = newestHere(slug);
    if (here !== undefined) return here;
    throw error;
  }
  const card = cards.find((one) => one.slug === slug);
  if (!card) throw missing(slug);
  return card.pack;
}

async function download(
  slug: string,
  revision: string,
  into: string,
): Promise<void> {
  const response = await call(fileUrl(slug, revision, PACK_ARCHIVE));
  if (response.status === 404)
    throw new Fail(
      `${slug} has no revision ${revision} on ${site()}. \`rising update\` moves this workspace to the latest one.`,
    );
  if (!response.ok) throw refused(response.status);
  const staging = `${into}.${process.pid}`;
  rmSync(staging, { recursive: true, force: true });
  unpack(response.body, staging);
  mkdirSync(revisions(slug), { recursive: true });
  try {
    renameSync(staging, into);
  } catch (error) {
    // Another `rising` unpacked the same revision first; theirs is identical.
    rmSync(staging, { recursive: true, force: true });
    if (!existsSync(join(into, PACK_MANIFEST))) throw error;
  }
}

export async function open(slug: string, revision?: string): Promise<Course> {
  const local = localCourses();
  if (local) {
    const folder = join(local, slug);
    if (!existsSync(join(folder, PACK_MANIFEST))) throw missing(slug);
    return load(folder);
  }
  const rev = revision ?? (await latest(slug));
  const folder = join(revisions(slug), rev);
  if (!existsSync(join(folder, PACK_MANIFEST)))
    await download(slug, rev, folder);
  return load(folder);
}
