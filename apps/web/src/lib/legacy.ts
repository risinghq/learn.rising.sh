import { readJson, write } from "./preferences";
import {
  answer,
  bookmark,
  keyOf,
  note,
  placeId,
  type Entry,
  type Saved,
} from "./saved";

/** Until 2026-12-21 each course kept its bookmarks, notes and answers under keys of their own. */
const BOOKMARKS = "rising-bookmarks:";
/** Until 2026-12-19 a course held one bookmark. */
const SINGLE = "rising-bookmark:";
const NOTES = "rising-notes:";
const ANSWERS = "rising-answers:";

function names(): string[] {
  try {
    return Object.keys(localStorage);
  } catch {
    return [];
  }
}

function* found(name: string): Generator<[string, { at: number }]> {
  const course = name.slice(name.indexOf(":") + 1);
  const value = readJson(name);
  const items = Array.isArray(value) ? value : [];
  if (name.startsWith(BOOKMARKS) || name.startsWith(SINGLE))
    for (const item of name.startsWith(SINGLE) ? [value] : items) {
      const mark = bookmark(item);
      if (mark) yield [keyOf(course, "bookmark", placeId(mark)), mark];
    }
  else if (name.startsWith(NOTES))
    for (const item of items) {
      const kept = note(item);
      if (kept) yield [keyOf(course, "note", kept.id), kept];
    }
  else if (name.startsWith(ANSWERS))
    for (const [id, item] of Object.entries(value ?? {})) {
      const given = answer(item);
      if (given) yield [keyOf(course, "answer", id), given];
    }
}

/** Moves what the old keys hold into `saved` and removes them. */
export function takeLegacy(saved: Saved): Saved {
  const entries: Record<string, Entry> = {};
  for (const name of names()) {
    if (![BOOKMARKS, SINGLE, NOTES, ANSWERS].some((p) => name.startsWith(p)))
      continue;
    for (const [key, value] of found(name))
      entries[key] = { value, changedAt: value.at };
    write(name, null);
  }
  return { ...saved, entries: { ...entries, ...saved.entries } };
}
