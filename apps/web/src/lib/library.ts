import { createSignal, onSettled, type Accessor } from "solid-js";
import { ANSWERS } from "./answers";
import { readJson, write } from "./preferences";

export type Place = { lesson: string; exercise?: string };
export type Bookmark = Place & { at: number };
export type Note = {
  id: string;
  lesson: string;
  quote: string;
  prefix: string;
  suffix: string;
  text: string;
  at: number;
};

const BOOKMARKS = "rising-bookmarks:";
const NOTES = "rising-notes:";
/** Before 2026-12-19 a course held one bookmark under this key. */
const SINGLE = "rising-bookmark:";

export function samePlace(a: Place | undefined, b: Place): boolean {
  return a?.lesson === b.lesson && a.exercise === b.exercise;
}

function place(value: unknown): Place | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { lesson, exercise } = value as Record<string, unknown>;
  if (typeof lesson !== "string") return undefined;
  return typeof exercise === "string" ? { lesson, exercise } : { lesson };
}

function bookmark(value: unknown): Bookmark | undefined {
  const found = place(value);
  if (!found) return undefined;
  const { at } = value as Record<string, unknown>;
  return { ...found, at: typeof at === "number" ? at : 0 };
}

function note(value: unknown): Note | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const v = value as Record<string, unknown>;
  const { id, lesson, quote, prefix, suffix, text, at } = v;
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
  return { id, lesson, quote, prefix, suffix, text, at };
}

function list<T>(key: string, parse: (value: unknown) => T | undefined): T[] {
  const stored = readJson(key);
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((item) => parse(item) ?? []);
}

export function readBookmarks(slug: string): Bookmark[] {
  const stored = list(BOOKMARKS + slug, bookmark);
  if (stored.length > 0) return stored;
  const single = bookmark(readJson(SINGLE + slug));
  return single ? [single] : [];
}

export function readNotes(slug: string): Note[] {
  return list(NOTES + slug, note);
}

/** Every course that holds a bookmark or a note, as the library page lists them. */
export function savedCourses(): string[] {
  const slugs = new Set<string>();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i) ?? "";
      for (const prefix of [BOOKMARKS, NOTES, SINGLE, ANSWERS])
        if (name.startsWith(prefix)) slugs.add(name.slice(prefix.length));
    }
  } catch {}
  return [...slugs].toSorted();
}

type Shelf = {
  bookmarks: Accessor<Bookmark[]>;
  notes: Accessor<Note[]>;
  toggleBookmark(here: Place): void;
  addNote(draft: Omit<Note, "id" | "at">): Note;
  editNote(id: string, text: string): void;
  removeNote(id: string): void;
};

const shelves = new Map<string, Shelf>();

/**
 * The learner's bookmarks and notes for one course, kept on this device so they work signed
 * out. Every caller of one course shares the same signals, so the page, the notes panel and
 * the sidebar agree.
 */
export function useShelf(slug: () => string): Shelf {
  const name = slug();
  const existing = shelves.get(name);
  if (existing) {
    onSettled(() => load(name));
    return existing;
  }
  const [bookmarks, setBookmarks] = createSignal<Bookmark[]>([]);
  const [notes, setNotes] = createSignal<Note[]>([]);
  const shelf: Shelf = {
    bookmarks,
    notes,
    toggleBookmark(here) {
      const current = bookmarks();
      const next = current.some((item) => samePlace(item, here))
        ? current.filter((item) => !samePlace(item, here))
        : [...current, { ...here, at: Date.now() }];
      setBookmarks(next);
      write(BOOKMARKS + name, next.length ? JSON.stringify(next) : null);
      write(SINGLE + name, null);
    },
    addNote(draft) {
      const added: Note = { ...draft, id: crypto.randomUUID(), at: Date.now() };
      commit([...notes(), added]);
      return added;
    },
    editNote(id, text) {
      commit(
        notes().map((item) =>
          Object.assign({}, item, item.id === id && { text }),
        ),
      );
    },
    removeNote(id) {
      commit(notes().filter((item) => item.id !== id));
    },
  };
  function commit(next: Note[]) {
    setNotes(next);
    write(NOTES + name, next.length ? JSON.stringify(next) : null);
  }
  shelves.set(name, shelf);
  pending.set(name, { setBookmarks, setNotes });
  onSettled(() => load(name));
  return shelf;
}

const pending = new Map<
  string,
  {
    setBookmarks: (value: Bookmark[]) => void;
    setNotes: (value: Note[]) => void;
  }
>();

function load(name: string) {
  const setters = pending.get(name);
  if (!setters) return;
  setters.setBookmarks(readBookmarks(name));
  setters.setNotes(readNotes(name));
}
