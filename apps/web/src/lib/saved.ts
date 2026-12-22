/** What a learner saves while reading, and how two copies of it merge. */
import type { Place } from "@learn/course/home";

export type Bookmark = { lesson: string; exercise?: string; at: number };
export type Note = {
  id: string;
  lesson: string;
  /** The section the quote starts in. The intro has none, and neither do notes from before 2026-12-22. */
  section?: string;
  quote: string;
  prefix: string;
  suffix: string;
  text: string;
  at: number;
};
export type Answer = { text: string; ticks: number[]; at: number };

export type Kind = "bookmark" | "note" | "answer";

/** A null value is a deletion the account has not heard of yet. */
export type Entry = { value: unknown; changedAt: number; unsent?: boolean };
export type Saved = {
  /** The last account revision this copy holds. */
  rev: number;
  entries: Readonly<Record<string, Entry>>;
};

export type Change = { key: string; value: string | null; changedAt: number };
export type Row = Change & { rev: number };

/** The most changes one request sends and the most rows one answer returns. */
export const PAGE = 100;
/** The longest JSON value the account takes. A longer one stays on the device. */
export const VALUE_MAX = 20_000;

export const EMPTY: Saved = { rev: 0, entries: {} };

export function keyOf(course: string, kind: Kind, id: string): string {
  return `${course}/${kind}/${id}`;
}

export function placeId(place: Place): string {
  return place.exercise ? `${place.lesson}/${place.exercise}` : place.lesson;
}

export function samePlace(a: Place | undefined, b: Place): boolean {
  return a?.lesson === b.lesson && a.exercise === b.exercise;
}

function fields(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;
}

export function bookmark(value: unknown): Bookmark | undefined {
  const { lesson, exercise, at } = fields(value) ?? {};
  if (typeof lesson !== "string") return undefined;
  const when = typeof at === "number" ? at : 0;
  return typeof exercise === "string"
    ? { lesson, exercise, at: when }
    : { lesson, at: when };
}

export function note(value: unknown): Note | undefined {
  const { id, lesson, section, quote, prefix, suffix, text, at } =
    fields(value) ?? {};
  if (
    typeof id !== "string" ||
    typeof lesson !== "string" ||
    typeof quote !== "string" ||
    typeof prefix !== "string" ||
    typeof suffix !== "string" ||
    typeof text !== "string" ||
    typeof at !== "number"
  )
    return undefined;
  const kept = { id, lesson, quote, prefix, suffix, text, at };
  return typeof section === "string" ? { ...kept, section } : kept;
}

export function answer(value: unknown): Answer | undefined {
  const { text, ticks, at } = fields(value) ?? {};
  if (typeof text !== "string" || typeof at !== "number") return undefined;
  const marks = Array.isArray(ticks)
    ? ticks.filter((tick): tick is number => typeof tick === "number")
    : [];
  return { text, ticks: marks, at };
}

/** The entries of one kind in one course, as [id, value] pairs. */
export function listOf<T>(
  saved: Saved,
  course: string,
  kind: Kind,
  parse: (value: unknown) => T | undefined,
): [string, T][] {
  const prefix = keyOf(course, kind, "");
  return Object.entries(saved.entries).flatMap(([key, entry]) => {
    if (!key.startsWith(prefix)) return [];
    const value = parse(entry.value);
    return value ? [[key.slice(prefix.length), value] as [string, T]] : [];
  });
}

/** Every course that holds something saved. */
export function coursesIn(saved: Saved): string[] {
  const slugs = Object.entries(saved.entries).flatMap(([key, entry]) =>
    entry.value === null ? [] : key.slice(0, key.indexOf("/")),
  );
  return [...new Set(slugs)].toSorted();
}

/** An edit is always newer than what it replaces, even when the device's clock is behind. */
export function edit(saved: Saved, key: string, value: unknown): Saved {
  const changedAt = Math.max(
    Date.now(),
    (saved.entries[key]?.changedAt ?? 0) + 1,
  );
  return {
    ...saved,
    entries: { ...saved.entries, [key]: { value, changedAt, unsent: true } },
  };
}

/** A guest's deletions have no other copy to reach, so they leave nothing behind. */
export function withoutDeletions(saved: Saved): Saved {
  return {
    ...saved,
    entries: Object.fromEntries(
      Object.entries(saved.entries).filter(([, entry]) => entry.value !== null),
    ),
  };
}

/** What a learner saved as a guest joins the account's copy, and the newer of two edits wins. */
export function adopt(saved: Saved, guest: Saved): Saved {
  const entries = { ...saved.entries };
  for (const [key, entry] of Object.entries(guest.entries))
    if (entry.changedAt > (entries[key]?.changedAt ?? -1))
      entries[key] = { ...entry, unsent: true };
  return { ...saved, entries };
}

/** The next page of edits to send. */
export function unsent(saved: Saved): Change[] {
  return Object.entries(saved.entries)
    .flatMap(([key, entry]) => {
      if (!entry.unsent) return [];
      const value = entry.value === null ? null : JSON.stringify(entry.value);
      if (value !== null && value.length > VALUE_MAX) return [];
      return [{ key, value, changedAt: entry.changedAt }];
    })
    .slice(0, PAGE);
}

/** Marks `sent` as delivered and takes the account's rows, except over a newer local edit. */
export function receive(
  saved: Saved,
  sent: readonly Change[],
  rows: readonly Row[],
): Saved {
  const entries = { ...saved.entries };
  for (const { key, changedAt } of sent) {
    const entry = entries[key];
    if (entry?.changedAt !== changedAt) continue;
    if (entry.value === null) delete entries[key];
    else entries[key] = { value: entry.value, changedAt };
  }
  for (const row of rows) {
    const entry = entries[row.key];
    if (entry?.unsent && entry.changedAt > row.changedAt) continue;
    if (row.value === null) delete entries[row.key];
    else
      entries[row.key] = {
        value: JSON.parse(row.value),
        changedAt: row.changedAt,
      };
  }
  return { rev: rows.at(-1)?.rev ?? saved.rev, entries };
}
