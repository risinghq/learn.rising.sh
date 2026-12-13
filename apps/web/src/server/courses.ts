import { env } from "cloudflare:workers";
import {
  outline,
  type Card,
  type Course,
  type Lesson,
  type Outline,
} from "../lib/course";
import type { Pack } from "@learn/course/types";

const INDEX = "courses/index.json";

export function revisionKey(slug: string, rev: string, file: string): string {
  return `courses/${slug}/${rev}/${file}`;
}

export async function cards(): Promise<Card[]> {
  const object = await env.COURSES.get(INDEX);
  return object ? object.json<Card[]>() : [];
}

export async function card(slug: string): Promise<Card | undefined> {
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
    const object = await env.COURSES.get(revisionKey(slug, rev, file));
    if (!object) return undefined;
    const value = await read(object);
    kept.set(slug, { rev, value });
    return value;
  };
}

const content = lastRevision(
  "content.json",
  async (object): Promise<Parsed> => {
    const course = await object.json<Course>();
    return { course, outline: outline(course) };
  },
);

const exercises = lastRevision("course.json", async (object) =>
  (await object.json<Pack>()).exercises.map((item) => item.name),
);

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
  const object = await env.COURSES.get(revisionKey(slug, rev, file));
  if (!object) return new Response("Not found", { status: 404 });
  return new Response(object.body, {
    headers: {
      "content-type": type,
      "cache-control": "public, max-age=31536000, immutable",
      etag: object.httpEtag,
    },
  });
}
