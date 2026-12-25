import { anchorAt, locate } from "@learn/course/anchor";
import {
  Show,
  createEffect,
  createMemo,
  createSignal,
  untrack,
} from "solid-js";
import { useCourse } from "../lib/course-context";
import { focusText } from "../lib/focus";
import type { Note } from "../lib/saved";
import { useShelf } from "../lib/shelf";
import { HighlightIcon, NoteIcon } from "./Icons";
import styles from "./Highlights.module.css";

const SKIP =
  "pre, button, input, textarea, .katex, .cm-editor, [data-no-notes]";

/** Phones hang the selection handles below the text and their own menu above it. */
const HANDLES = 36;

type Span = { id: string; start: number; end: number };
type Flat = { nodes: Text[]; starts: number[]; text: string };
type Pick = {
  start: number;
  end: number;
  section?: string;
  x: number;
  y: number;
};
type Editing = { id: string; x: number; y: number };

/** The article's readable text as one string, without code, math or controls. */
function flatten(root: HTMLElement): Flat {
  const nodes: Text[] = [];
  const starts: number[] = [];
  let text = "";
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const piece = node as Text;
    if (piece.parentElement?.closest(SKIP)) continue;
    nodes.push(piece);
    starts.push(text.length);
    text += piece.data;
  }
  return { nodes, starts, text };
}

function offsetOf(flat: Flat, node: Node, offset: number): number | undefined {
  const at = flat.nodes.indexOf(node as Text);
  return at === -1 ? undefined : flat.starts[at]! + offset;
}

/** A selection can end on an element or in skipped text; that maps to the next readable text. */
function selectedOffset(flat: Flat, node: Node, offset: number): number {
  const exact = offsetOf(flat, node, offset);
  if (exact !== undefined) return exact;
  const point = new Range();
  point.setStart(node, offset);
  const next = flat.nodes.findIndex((text) => point.comparePoint(text, 0) >= 0);
  return next === -1 ? flat.text.length : flat.starts[next]!;
}

/** A start on a node boundary belongs to the next node; an end belongs to the previous one. */
function rangeOf(flat: Flat, start: number, end: number): Range | undefined {
  const from = flat.nodes.findIndex(
    (node, i) => start < flat.starts[i]! + node.length,
  );
  const to = flat.nodes.findIndex(
    (node, i) => end <= flat.starts[i]! + node.length,
  );
  if (from === -1 || to === -1) return undefined;
  const range = new Range();
  range.setStart(flat.nodes[from]!, start - flat.starts[from]!);
  range.setEnd(flat.nodes[to]!, end - flat.starts[to]!);
  return range;
}

function sectionAt(node: Node): string | undefined {
  const element = node instanceof Element ? node : node.parentElement;
  return element?.closest("section")?.querySelector("h2")?.id || undefined;
}

function paint(name: string, ranges: Range[]) {
  if (!("highlights" in CSS)) return;
  if (ranges.length === 0) CSS.highlights.delete(name);
  else CSS.highlights.set(name, new Highlight(...ranges));
}

function floatAt(x: number, y: number, width: number, height: number) {
  return {
    left: `${Math.max(8, Math.min(x - width / 2, innerWidth - width - 8))}px`,
    // The keyboard shrinks dvh after the editor opens, so the page works this out.
    top: `max(8px, min(${y}px, 100dvh - ${height + 8}px))`,
  };
}

/** The paragraph, or other block of the lesson, that holds the start of a saved quote. */
function blockOf(item: Note): HTMLElement | undefined {
  const root = document.querySelector<HTMLElement>("[data-annotatable]");
  if (!root) return undefined;
  const flat = flatten(root);
  const start = locate(flat.text, item);
  if (start === undefined) return undefined;
  const at = rangeOf(flat, start, start + item.quote.length)?.startContainer
    .parentElement;
  return (
    at?.closest<HTMLElement>("p, li, h1, h2, h3, h4, td, th, pre") ??
    at ??
    undefined
  );
}

/** Scrolls the lesson to a saved quote and moves the focus there. */
export function reveal(item: Note) {
  const block = blockOf(item);
  focusText(block);
  block?.scrollIntoView({ block: "center", behavior: "smooth" });
}

/**
 * Lets the learner select lesson text to highlight it or attach a note. A note is
 * found again by its quote, so a lesson edit moves it with the words.
 * The highlights use the CSS Custom Highlight API, which paints over text without changing
 * the markup the server rendered.
 */
export function Highlights(props: { lesson: string }) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline);
  const mine = createMemo(() =>
    shelf.notes().filter((item) => item.lesson === props.lesson),
  );
  const [anchor, setAnchor] = createSignal<HTMLElement>();
  const [pick, setPick] = createSignal<Pick>();
  const [editing, setEditing] = createSignal<Editing>();
  const [spans, setSpans] = createSignal<Span[]>([]);
  const article = () =>
    anchor()?.parentElement?.querySelector<HTMLElement>("[data-annotatable]") ??
    undefined;

  const draw = (root: HTMLElement, notes: Note[]) => {
    const flat = flatten(root);
    const found: Span[] = [];
    for (const item of notes) {
      const start = locate(flat.text, item);
      if (start !== undefined)
        found.push({ id: item.id, start, end: start + item.quote.length });
    }
    setSpans(found);
    const noted = new Set(
      notes.filter((item) => item.text).map((item) => item.id),
    );
    const ranges = (withText: boolean) =>
      found
        .filter((item) => noted.has(item.id) === withText)
        .flatMap((item) => rangeOf(flat, item.start, item.end) ?? []);
    paint("rising-mark", ranges(false));
    paint("rising-noted", ranges(true));
  };

  createEffect(
    () => [article(), mine()] as const,
    ([root, notes]) => {
      if (!root) return;
      const redraw = () => draw(root, notes);
      redraw();
      const watch = new MutationObserver(redraw);
      watch.observe(root, { childList: true, subtree: true });
      return () => {
        watch.disconnect();
        paint("rising-mark", []);
        paint("rising-noted", []);
      };
    },
  );

  createEffect(article, (root) => {
    if (!root) return;
    let touch = false;
    let pause: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      const selection = getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setPick(undefined);
        return;
      }
      const range = selection.getRangeAt(0);
      const flat = flatten(root);
      const start = selectedOffset(
        flat,
        range.startContainer,
        range.startOffset,
      );
      const end = selectedOffset(flat, range.endContainer, range.endOffset);
      if (start === end) {
        setPick(undefined);
        return;
      }
      const box = range.getBoundingClientRect();
      setPick({
        start,
        end,
        section: sectionAt(range.startContainer),
        x: box.left + box.width / 2,
        y: touch ? box.bottom + HANDLES : box.top - 52,
      });
    };
    const onSelect = () => queueMicrotask(settle);
    const onPointerDown = (event: PointerEvent) => {
      touch = event.pointerType === "touch";
    };
    // A long press and a drag of the selection handles send no mouseup or pointerup.
    const onSelectionChange = () => {
      if (!touch) return;
      clearTimeout(pause);
      pause = setTimeout(settle, 250);
    };
    const onClick = (event: MouseEvent) => {
      if (!getSelection()?.isCollapsed) return;
      const hit = document.caretPositionFromPoint?.(
        event.clientX,
        event.clientY,
      );
      if (!hit) return;
      const at = offsetOf(flatten(root), hit.offsetNode, hit.offset);
      const found = spans().find(
        (item) => at !== undefined && at >= item.start && at <= item.end,
      );
      if (found)
        setEditing({ id: found.id, x: event.clientX, y: event.clientY });
    };
    root.addEventListener("mouseup", onSelect);
    root.addEventListener("keyup", onSelect);
    root.addEventListener("click", onClick);
    root.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("selectionchange", onSelectionChange);
    return () => {
      clearTimeout(pause);
      root.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("selectionchange", onSelectionChange);
      root.removeEventListener("mouseup", onSelect);
      root.removeEventListener("keyup", onSelect);
      root.removeEventListener("click", onClick);
    };
  });

  const keep = (withNote: boolean) => {
    const chosen = pick();
    const root = article();
    if (!chosen || !root) return;
    const draft = anchorAt(flatten(root).text, chosen.start, chosen.end);
    const added = shelf.addNote({
      lesson: props.lesson,
      section: chosen.section,
      ...draft,
      text: "",
    });
    getSelection()?.removeAllRanges();
    setPick(undefined);
    if (withNote) setEditing({ id: added.id, x: chosen.x, y: chosen.y + 76 });
  };

  const current = () => mine().find((item) => item.id === editing()?.id);
  /** The editor goes away, so the focus moves to the words the note is about. */
  const leave = (note: Note) => {
    focusText(blockOf(note));
    setEditing(undefined);
  };

  return (
    <div ref={setAnchor} class={styles.root} data-no-notes>
      <Show when={pick()}>
        {(chosen) => (
          <div
            class={styles.popover}
            role="group"
            aria-label="Selected text"
            style={floatAt(chosen().x, chosen().y, 190, 52)}
            onMouseDown={(event) => event.preventDefault()}
          >
            <button type="button" onClick={() => keep(false)}>
              <HighlightIcon size={16} /> Highlight
            </button>
            <button type="button" onClick={() => keep(true)}>
              <NoteIcon size={16} /> Note
            </button>
          </div>
        )}
      </Show>
      <Show when={current()}>
        {(note) => (
          <Editor
            note={note()}
            at={floatAt(editing()!.x, editing()!.y + 12, 300, 240)}
            onSave={(text) => shelf.editNote(note().id, text)}
            onRemove={() => {
              const removed = note();
              leave(removed);
              shelf.removeNote(removed.id);
            }}
            onClose={() => leave(note())}
          />
        )}
      </Show>
    </div>
  );
}

function Editor(props: {
  note: Note;
  at: { left: string; top: string };
  onSave: (text: string) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [text, setText] = createSignal(untrack(() => props.note.text));
  const [field, setField] = createSignal<HTMLTextAreaElement>();
  createEffect(field, (node) => node?.focus());
  const save = () => {
    props.onSave(text().trim());
    props.onClose();
  };
  return (
    <div
      class={styles.editor}
      style={props.at}
      role="dialog"
      aria-label="Note"
      data-no-notes
      onKeyDown={(event) => {
        // Escape keeps what was written, since nothing could bring it back.
        if (event.key === "Escape") save();
      }}
    >
      <q class={styles.quote}>{props.note.quote}</q>
      <textarea
        ref={setField}
        rows="4"
        aria-label="Your note"
        placeholder="Write a note"
        value={text()}
        onInput={(event) => setText(event.currentTarget.value)}
      />
      <div class={styles.row}>
        <button
          type="button"
          class={styles.danger}
          onClick={() => props.onRemove()}
        >
          Delete
        </button>
        <button type="button" class={styles.save} onClick={save}>
          Save
        </button>
      </div>
    </div>
  );
}
