import { For, Show, createEffect, createSignal } from "solid-js";
import { reveal } from "./Highlights";
import { BookmarkIcon, CloseIcon } from "./Icons";
import type { Note } from "../lib/saved";
import styles from "./NotesDrawer.module.css";

export type Bookmarking = {
  on: boolean;
  page: "lesson" | "exercise";
  toggle: () => void;
};

/** The notes saved on this lesson, in a panel that slides in from the right. */
export function NotesDrawer(props: {
  open: boolean;
  onClose: () => void;
  notes: Note[];
  bookmark: Bookmarking;
}) {
  const [closer, setCloser] = createSignal<HTMLButtonElement>();
  const show = (item: Note) => {
    props.onClose();
    reveal(item);
  };
  createEffect(
    () => (props.open ? closer() : undefined),
    (button) => {
      if (!button) return;
      const opener = document.activeElement;
      button.focus({ preventScroll: true });
      return () => {
        if (opener instanceof HTMLElement)
          opener.focus({ preventScroll: true });
      };
    },
  );
  return (
    <>
      <div
        class={styles.scrim}
        data-open={props.open ? "" : undefined}
        onClick={() => props.onClose()}
      />
      <aside
        class={styles.drawer}
        data-open={props.open ? "" : undefined}
        aria-label="Your notes"
        inert={!props.open}
      >
        <header class={styles.head}>
          <h2>Your notes</h2>
          <button
            ref={setCloser}
            type="button"
            class="icon-button"
            aria-label="Close"
            onClick={() => props.onClose()}
          >
            <CloseIcon />
          </button>
        </header>
        <button
          type="button"
          class={styles.mark}
          aria-pressed={props.bookmark.on ? "true" : "false"}
          onClick={() => props.bookmark.toggle()}
        >
          <BookmarkIcon size={16} filled={props.bookmark.on} />
          {props.bookmark.on
            ? "Remove the bookmark"
            : `Bookmark this ${props.bookmark.page}`}
        </button>
        <Show
          when={props.notes.length > 0}
          fallback={
            <p class={styles.empty}>
              No notes found for this lesson. Select text to highlight it or add
              a note. <a href="/library">View all notes</a>
            </p>
          }
        >
          <ul class={styles.list}>
            <For each={props.notes}>
              {(item) => (
                <li>
                  <button
                    type="button"
                    class={styles.entry}
                    onClick={() => show(item)}
                  >
                    <q>{item.quote}</q>
                    <Show when={item.text}>
                      <span class={styles.text}>{item.text}</span>
                    </Show>
                  </button>
                </li>
              )}
            </For>
          </ul>
          <a class={styles.all} href="/library">
            View all notes
          </a>
        </Show>
      </aside>
    </>
  );
}
