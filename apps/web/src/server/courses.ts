import { env } from "cloudflare:workers";
import {
  outline,
  type Card,
  type Course,
  type Lesson,
  type Outline,
} from "../course";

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

// A revision never changes, so an isolate keeps the last one it parsed of each course.
const parsed = new Map<string, Parsed>();

async function revision(
  slug: string,
  rev: string,
): Promise<Parsed | undefined> {
  const kept = parsed.get(slug);
  if (kept?.course.revision === rev) return kept;
  const object = await env.COURSES.get(revisionKey(slug, rev, "course.json"));
  if (!object) return undefined;
  const value = await object.json<Course>();
  const entry = { course: value, outline: outline(value) };
  parsed.set(slug, entry);
  return entry;
}

/** Undefined when no course has that slug. */
export async function liveOutline(slug: string): Promise<Outline | undefined> {
  const found = await card(slug);
  return found && (await revision(slug, found.revision))?.outline;
}

export async function lessonOf(
  slug: string,
  rev: string,
  id: string,
): Promise<Lesson | undefined> {
  const entry = await revision(slug, rev);
  return entry?.course.lessons.find((item) => item.id === id);
}

export async function hasExercise(
  slug: string,
  rev: string,
  name: string,
): Promise<boolean> {
  const entry = await revision(slug, rev);
  return (
    entry?.course.lessons.some((item) =>
      item.steps.some(
        (step) => "exercise" in step && step.exercise.name === name,
      ),
    ) ?? false
  );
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
