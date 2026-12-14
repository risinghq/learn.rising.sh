import { createSignal, onSettled } from "solid-js";
import { readJson, write } from "./preferences";

export type Place = { lesson: string; exercise?: string };

const key = (slug: string) => `rising-bookmark:${slug}`;

function place(value: unknown): Place | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { lesson, exercise } = value as Record<string, unknown>;
  if (typeof lesson !== "string") return undefined;
  return typeof exercise === "string" ? { lesson, exercise } : { lesson };
}

export function samePlace(a: Place | undefined, b: Place): boolean {
  return a?.lesson === b.lesson && a.exercise === b.exercise;
}

/**
 * One bookmark per course, kept on this device so it works signed out. Placing it on another
 * page moves it there, like a paper bookmark.
 */
export function useBookmark(slug: () => string) {
  const [at, setAt] = createSignal<Place>();
  onSettled(() => {
    setAt(place(readJson(key(slug()))));
  });
  return {
    at,
    toggle(here: Place) {
      const next = samePlace(at(), here) ? undefined : here;
      setAt(next);
      write(key(slug()), next ? JSON.stringify(next) : null);
    },
  };
}
