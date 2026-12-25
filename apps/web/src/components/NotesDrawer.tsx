import { createEffect, createSignal, flush, For, Show } from "solid-js";
import { reveal } from "./Highlights";
import { BookmarkIcon, CloseIcon } from "./Icons";
import type { Note } from "../lib/saved";
import styles from "./NotesDrawer.module.css";

export type Bookmarking = {
  on: boolean;
  toggle: () => void;
};

/** The notes saved on this lesson, in a dialog that slides in from the right. */
export function NotesDrawer(props: {
  open: boolean;
  onClose: () => void;
  notes: Note[];
  bookmark: Bookmarking;
}) {
  const [dialog, setDialog] = createSignal<HTMLDialogElement>();
  createEffect(
    () => ({ open: props.open, node: dialog() }),
    ({ open, node }) => {
      if (!node) return;
      if (open && !node.open) node.showModal();
      if (!open && node.open) node.close();
    },
  );
  const show = (item: Note) => {
    props.onClose();
    // The dialog gives the focus back as it closes, so it closes before the quote takes it.
    flush();
    reveal(item);
  };
  return (
    <dialog
      ref={setDialog}
      class={styles.drawer}
      aria-label="Your notes"
      onClose={() => props.onClose()}
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onClose();
      }}
    >
      <div class={styles.panel}>
        <header class={styles.head}>
          <h2>Your notes</h2>
          <button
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
          onClick={() => props.bookmark.toggle()}
        >
          <BookmarkIcon size={16} filled={props.bookmark.on} />
          {props.bookmark.on ? "Remove the bookmark" : "Bookmark this lesson"}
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
      </div>
    </dialog>
  );
}
