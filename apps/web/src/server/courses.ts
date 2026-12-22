import { env } from "cloudflare:workers";
import {
  outline,
  type Card,
  type Course,
  type Lesson,
  type Outline,
} from "@learn/course";
import {
  assetKey,
  assetType,
  CONTENT,
  INDEX_KEY,
  objectKey,
  PACK_MANIFEST,
} from "@learn/course/layout";
import { searchEntries, type Hit } from "@learn/course/search";
import type { Pack } from "@learn/course/types";

const INDEX_TTL_MS = 30_000;
let index: { at: number; cards: Card[] } | undefined;

/**
 * Every page reads the index, so a warm isolate reuses it for a short while after a publish. It
 * keeps the cards and not the read: a Worker promise settles only for the request that made it.
 */
export async function cards(): Promise<Card[]> {
  const at = Date.now();
  if (index && at - index.at < INDEX_TTL_MS) return index.cards;
  const read = await readIndex();
  index = { at, cards: read };
  return read;
}

async function readIndex(): Promise<Card[]> {
  const object = await env.COURSES.get(INDEX_KEY);
  return object ? object.json<Card[]>() : [];
}

async function card(slug: string): Promise<Card | undefined> {
  return (await cards()).find((item) => item.slug === slug);
}

type Parsed = { course: Course; outline: Outline };

/** A revision never changes, so an isolate keeps the last one it read of each course. */
function lastRevision<T>(
  file: string,
  read: (object: R2ObjectBody) => Promise<T>,
): (slug: string, rev: string) => Promise<T | undefined> {
  const kept = new Map<string, { rev: string; value: T }>();
  return async (slug, rev) => {
    const hit = kept.get(slug);
    if (hit?.rev === rev) return hit.value;
    const object = await env.COURSES.get(objectKey(slug, rev, file));
    if (!object) return undefined;
    const value = await read(object);
    kept.set(slug, { rev, value });
    return value;
  };
}

const content = lastRevision(CONTENT, async (object): Promise<Parsed> => {
  const course = await object.json<Course>();
  return { course, outline: outline(course) };
});

const exercises = lastRevision(PACK_MANIFEST, async (object) =>
  (await object.json<Pack>()).exercises.map((item) => item.name),
);

async function live(): Promise<Parsed[]> {
  const found = await Promise.all(
    (await cards()).map((item) => content(item.slug, item.content)),
  );
  return found.filter((item) => item !== undefined);
}

export async function outlines(): Promise<Outline[]> {
  return (await live()).map((item) => item.outline);
}

export async function searchIndex(): Promise<Hit[]> {
  return searchEntries((await live()).map((item) => item.course));
}

/** Undefined when no course has that slug. */
export async function liveOutline(slug: string): Promise<Outline | undefined> {
  const found = await card(slug);
  return found && (await content(slug, found.content))?.outline;
}

export async function lessonOf(
  slug: string,
  rev: string,
  id: string,
): Promise<Lesson | undefined> {
  const entry = await content(slug, rev);
  return entry?.course.lessons.find((item) => item.id === id);
}

export async function hasExercise(
  slug: string,
  pack: string,
  name: string,
): Promise<boolean> {
  return (await exercises(slug, pack))?.includes(name) ?? false;
}

export async function revisionFile(
  slug: string,
  rev: string,
  file: string,
  type: string,
): Promise<Response> {
  return unchanging(objectKey(slug, rev, file), type);
}

/** A script, style or font of another build. */
export async function keptAsset(name: string): Promise<Response> {
  const type = assetType(name);
  if (!type) return new Response("Not found", { status: 404 });
  return unchanging(assetKey(name), type);
}

async function unchanging(key: string, type: string): Promise<Response> {
  const object = await env.COURSES.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=31536000, immutable",
      etag: object.httpEtag,
    },
  });
}
