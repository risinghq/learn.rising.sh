import type { RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import { PrivateHead } from "../components/PageHead";
import { SiteHeader } from "../components/SiteHeader";
import { exerciseHref, lessonHref } from "../lib/course";
import { readAnswers, removeAnswer } from "../lib/answers";
import { getOutline } from "../lib/courses";
import {
  readBookmarks,
  readNotes,
  savedCourses,
  useShelf,
  type Place,
} from "../lib/library";
import styles from "./library.module.css";

export const route = {
  preload: async () => {
    await import("../lib/courses");
  },
} satisfies RouteDefinition;

export default function LibraryPage() {
  const [slugs, setSlugs] = createSignal<string[]>([]);
  onSettled(() => {
    setSlugs(
      savedCourses().filter(
        (slug) =>
          readBookmarks(slug).length +
            readNotes(slug).length +
            Object.keys(readAnswers(slug)).length >
          0,
      ),
    );
  });
  return (
    <>
      <PrivateHead title="Library" />
      <SiteHeader />
      <main class={["page", styles.library]}>
        <h1>Your library</h1>
        <p class={styles.lead}>
          Bookmarks and notes stay on this device. Select text in a lesson to
          highlight it or write a note.
        </p>
        <Show
          when={slugs().length > 0}
          fallback={
            <p class={styles.empty}>
              Nothing saved yet. Open a lesson, select a sentence and choose
              Note, or use the bookmark in the header to save a page.{" "}
              <a href="/">Browse courses</a>
            </p>
          }
        >
          <For each={slugs()}>{(slug) => <Shelf slug={slug} />}</For>
        </Show>
      </main>
    </>
  );
}

function Shelf(props: { slug: string }) {
  const shelf = useShelf(() => props.slug);
  const outline = createMemo(() => getOutline(props.slug));
  const title = (id: string) =>
    outline()?.lessons.find((lesson) => lesson.id === id)?.title ?? id;
  const href = (place: Place) =>
    place.exercise
      ? exerciseHref(props.slug, place.lesson, place.exercise)
      : lessonHref(props.slug, place.lesson);
  const bookmarks = () => shelf.bookmarks().toSorted((a, b) => b.at - a.at);
  const notes = () => shelf.notes().toSorted((a, b) => b.at - a.at);
  const [answers, setAnswers] = createSignal(
    [] as [string, ReturnType<typeof readAnswers>[string]][],
  );
  const loadAnswers = () => {
    setAnswers(
      Object.entries(readAnswers(props.slug)).toSorted(
        (a, b) => b[1].at - a[1].at,
      ),
    );
  };
  onSettled(loadAnswers);
  return (
    <Show when={bookmarks().length + notes().length + answers().length > 0}>
      <section class={styles.course}>
        <h2>{outline()?.title ?? props.slug}</h2>
        <Show when={answers().length > 0}>
          <h3>Your answers</h3>
          <ul class={styles.list}>
            <For each={answers()}>
              {([key, answer]) => (
                <li class={styles.note}>
                  <a href={lessonHref(props.slug, key.split("/")[0]!)}>
                    <span>{title(key.split("/")[0]!)}</span>
                  </a>
                  <p>{answer.text}</p>
                  <button
                    type="button"
                    class={styles.remove}
                    onClick={() => {
                      removeAnswer(props.slug, key);
                      loadAnswers();
                    }}
                  >
                    Delete
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
        <Show when={bookmarks().length > 0}>
          <h3>Bookmarks</h3>
          <ul class={styles.list}>
            <For each={bookmarks()}>
              {(mark) => (
                <li class={styles.row}>
                  <a href={href(mark)}>
                    {title(mark.lesson)}
                    <Show when={mark.exercise}>
                      {(name) => <span> · {name()}</span>}
                    </Show>
                  </a>
                  <button
                    type="button"
                    class={styles.remove}
                    onClick={() => shelf.toggleBookmark(mark)}
                  >
                    Remove
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
        <Show when={notes().length > 0}>
          <h3>Notes</h3>
          <ul class={styles.list}>
            <For each={notes()}>
              {(note) => (
                <li class={styles.note}>
                  <a href={href(note)}>
                    <q>{note.quote}</q>
                    <span>{title(note.lesson)}</span>
                  </a>
                  <Show when={note.text}>
                    <p>{note.text}</p>
                  </Show>
                  <button
                    type="button"
                    class={styles.remove}
                    onClick={() => shelf.removeNote(note.id)}
                  >
                    Delete
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </section>
    </Show>
  );
}
