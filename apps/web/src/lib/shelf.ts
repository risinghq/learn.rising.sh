import type { Outline } from "@learn/course";
import { home, type Place } from "@learn/course/home";
import { revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  type Accessor,
} from "solid-js";
import { allowSync } from "../server/limits";
import { savedSince, store } from "../server/saved";
import { sessionOf } from "../server/session";
import { getAccount, type Account } from "./account";
import { takeLegacy } from "./legacy";
import { readJson, write } from "./preferences";
import {
  EMPTY,
  PAGE,
  adopt,
  answer,
  bookmark,
  coursesIn,
  edit,
  keyOf,
  listOf,
  note,
  placeId,
  receive,
  samePlace,
  unsent,
  withoutDeletions,
  type Answer,
  type Bookmark,
  type Change,
  type Kind,
  type Note,
  type Row,
  type Saved,
} from "./saved";

/**
 * Null when `owner` is not the learner this session belongs to, so one learner's edits never
 * reach another's account.
 */
async function exchange(
  owner: string,
  rev: number,
  changes: Change[],
): Promise<Row[] | null> {
  "use server";
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (!session || session.user.id !== owner) return null;
  if (!(await allowSync(owner))) throw new Error("too many requests");
  if (changes.length > 0) await store(owner, changes);
  return savedSince(owner, rev);
}

const GUEST = "guest";
const KEY = "rising-saved:";
const SEND_AFTER_MS = 1000;

/**
 * One copy per learner on this device, and a guest's under its own name. `current` is what the
 * page works from; the signal only announces it, because Solid applies a write later.
 */
let owner: string | undefined;
let current: Saved = EMPTY;
const [shown, show] = createSignal<Saved>(EMPTY);

function stored(name: string): Saved | undefined {
  const value = readJson(KEY + name) as Partial<Saved> | undefined;
  return typeof value?.rev === "number" && typeof value.entries === "object"
    ? { rev: value.rev, entries: value.entries }
    : undefined;
}

function keep(next: Saved): void {
  current = owner === GUEST ? withoutDeletions(next) : next;
  if (owner) write(KEY + owner, JSON.stringify(current));
  show(current);
}

/** Starts from what is stored, since another tab may have written since. */
function latest(): Saved {
  return (owner && stored(owner)) || current;
}

function open(name: string): void {
  owner = name;
  const guest = takeLegacy(stored(GUEST) ?? EMPTY);
  if (name === GUEST) {
    keep(guest);
    return;
  }
  keep(adopt(stored(name) ?? EMPTY, guest));
  write(KEY + GUEST, null);
  void sync();
}

let running: Promise<void> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Unsent edits stay in the stored copy, so a failed exchange is retried by the next one. */
function sync(): Promise<void> {
  clearTimeout(timer);
  running ??= exchangeAll()
    .catch(() => {})
    .finally(() => {
      running = undefined;
    });
  return running;
}

async function exchangeAll(): Promise<void> {
  const name = owner;
  if (!name || name === GUEST) return;
  const before = latest();
  const changes = unsent(before);
  const rows = await exchange(name, before.rev, changes);
  if (owner !== name) return;
  if (!rows) {
    await revalidate(getAccount.key, true);
    return;
  }
  keep(receive(latest(), changes, rows));
  if (rows.length === PAGE || unsent(current).length > 0) await exchangeAll();
}

function change(key: string, value: unknown): void {
  if (!owner) open(GUEST);
  keep(edit(latest(), key, value));
  clearTimeout(timer);
  if (owner !== GUEST) timer = setTimeout(sync, SEND_AFTER_MS);
}

function onVisible(): void {
  if (document.visibilityState === "visible") void sync();
}

function onStorage(event: StorageEvent): void {
  if (!owner || event.key !== KEY + owner) return;
  current = stored(owner) ?? EMPTY;
  show(current);
}

/** Opens the copy that belongs to whoever is signed in. The header calls it on every page. */
export function followAccount(account: Accessor<Account>): void {
  createEffect(
    () => account().learner?.id ?? GUEST,
    (name) => {
      if (name !== owner) open(name);
    },
  );
  onSettled(() => {
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("storage", onStorage);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("storage", onStorage);
    };
  });
}

/** The device keeps a signed-out learner's copy only when some of it was never sent. */
export async function signOut(): Promise<void> {
  await running;
  await sync();
  if (
    owner &&
    owner !== GUEST &&
    !Object.values(latest().entries).some((entry) => entry.unsent)
  )
    write(KEY + owner, null);
  await fetch("/api/auth/sign-out", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  location.reload();
}

/** Every course the learner saved something in. */
export const savedCourses = (): string[] => coursesIn(shown());

type Question = { lesson: string; question: string };
export type Answered = Answer & Question;

export type Shelf = {
  bookmarks: Accessor<Bookmark[]>;
  notes: Accessor<Note[]>;
  /** Written answers by question. */
  answers: Accessor<ReadonlyMap<string, Answered>>;
  toggleBookmark(here: Place): void;
  addNote(draft: Omit<Note, "id" | "at">): Note;
  editNote(id: string, text: string): void;
  removeNote(id: string): void;
  saveAnswer(to: Question, answer: Omit<Answer, "at">): void;
  removeAnswer(question: string): void;
};

/** One item per name, the newest, when a move left two stored items for the same thing. */
function newest<T extends { at: number }>(
  items: T[],
  name: (item: T) => string,
): Map<string, T> {
  const oldestFirst = items.toSorted((a, b) => a.at - b.at);
  return new Map(oldestFirst.map((item) => [name(item), item]));
}

/**
 * What the learner saved in one course. An item is stored under the lesson it was saved in and
 * comes out with the lesson that holds it now, so a course can move things without a migration.
 */
export function useShelf(
  course: Accessor<Pick<Outline, "slug" | "lessons">>,
): Shelf {
  const now = <T extends Place>(item: T): T => ({
    ...item,
    lesson: home(course(), item),
  });
  const storedBookmarks = (from: Saved) =>
    listOf(from, course().slug, "bookmark", bookmark).map(
      ([id, item]) => [id, now(item)] as const,
    );
  const storedAnswers = (from: Saved) =>
    listOf(from, course().slug, "answer", answer).map(([id, item]) => {
      const [lesson, question] = id.split("/") as [string, string];
      return [id, now({ ...item, lesson, question })] as const;
    });
  const forget = (kind: Kind, ids: string[]) => {
    for (const id of ids) change(keyOf(course().slug, kind, id), null);
  };
  const bookmarks = createMemo(() => [
    ...newest(
      storedBookmarks(shown()).map(([, item]) => item),
      placeId,
    ).values(),
  ]);
  const notes = createMemo(() =>
    listOf(shown(), course().slug, "note", note).map(([, item]) => now(item)),
  );
  const answers = createMemo(() =>
    newest(
      storedAnswers(shown()).map(([, item]) => item),
      (item) => item.question,
    ),
  );
  return {
    bookmarks,
    notes,
    answers,
    toggleBookmark(here) {
      const marked = storedBookmarks(latest()).filter(([, item]) =>
        samePlace(item, here),
      );
      if (marked.length > 0) {
        forget(
          "bookmark",
          marked.map(([id]) => id),
        );
        return;
      }
      const { lesson, exercise } = here;
      change(keyOf(course().slug, "bookmark", placeId(here)), {
        lesson,
        exercise,
        at: Date.now(),
      });
    },
    addNote(draft) {
      const added = { ...draft, id: crypto.randomUUID(), at: Date.now() };
      change(keyOf(course().slug, "note", added.id), added);
      return added;
    },
    editNote(id, text) {
      const key = keyOf(course().slug, "note", id);
      const found = note(latest().entries[key]?.value);
      if (found && found.text !== text) change(key, { ...found, text });
    },
    removeNote(id) {
      forget("note", [id]);
    },
    saveAnswer({ lesson, question }, given) {
      const id = `${lesson}/${question}`;
      change(keyOf(course().slug, "answer", id), { ...given, at: Date.now() });
    },
    removeAnswer(question) {
      forget(
        "answer",
        storedAnswers(latest()).flatMap(([id, item]) =>
          item.question === question ? [id] : [],
        ),
      );
    },
  };
}
