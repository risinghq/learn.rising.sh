import { anchorAt, locate } from "@learn/course/anchor";
import { Show, createEffect, createMemo, createSignal } from "solid-js";
import { useCourse } from "../lib/course-context";
import type { Note } from "../lib/saved";
import { useShelf } from "../lib/shelf";
import { HighlightIcon, NoteIcon } from "./Icons";
import styles from "./Highlights.module.css";

const SKIP =
  "pre, button, input, textarea, .katex, .cm-editor, [data-no-notes]";

type Span = { id: string; start: number; end: number };
type Flat = { nodes: Text[]; starts: number[]; text: string };
type Pick = { start: number; end: number; x: number; y: number };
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

function paint(name: string, ranges: Range[]) {
  if (!("highlights" in CSS)) return;
  if (ranges.length === 0) CSS.highlights.delete(name);
  else CSS.highlights.set(name, new Highlight(...ranges));
}

function floatAt(x: number, y: number, width: number) {
  return {
    left: `${Math.max(8, Math.min(x - width / 2, innerWidth - width - 8))}px`,
    top: `${Math.max(8, y)}px`,
  };
}

/** Scrolls the lesson to a saved quote. */
export function reveal(item: Note) {
  const root = document.querySelector<HTMLElement>("[data-annotatable]");
  if (!root) return;
  const flat = flatten(root);
  const start = locate(flat.text, item);
  const range =
    start === undefined
      ? undefined
      : rangeOf(flat, start, start + item.quote.length);
  range?.startContainer.parentElement?.scrollIntoView({
    block: "center",
    behavior: "smooth",
  });
}

/**
 * Lets the learner select lesson text to highlight it or attach a note. Notes live on this
 * device and are found again by their quote, so a lesson edit moves them with the words.
 * The highlights use the CSS Custom Highlight API, which paints over text without changing
 * the markup the server rendered.
 */
export function Highlights(props: { lesson: string }) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline.slug);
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
    const settle = () => {
      const selection = getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setPick(undefined);
        return;
      }
      const range = selection.getRangeAt(0);
      const flat = flatten(root);
      const a = offsetOf(flat, range.startContainer, range.startOffset);
      const b = offsetOf(flat, range.endContainer, range.endOffset);
      if (a === undefined || b === undefined || a === b) {
        setPick(undefined);
        return;
      }
      const box = range.getBoundingClientRect();
      setPick({
        start: Math.min(a, b),
        end: Math.max(a, b),
        x: box.left + box.width / 2,
        y: box.top,
      });
    };
    const onSelect = () => queueMicrotask(settle);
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
    return () => {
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
    const added = shelf.addNote({ lesson: props.lesson, ...draft, text: "" });
    getSelection()?.removeAllRanges();
    setPick(undefined);
    if (withNote) setEditing({ id: added.id, x: chosen.x, y: chosen.y + 24 });
  };

  const current = () => mine().find((item) => item.id === editing()?.id);

  return (
    <div ref={setAnchor} class={styles.root} data-no-notes>
      <Show when={pick()}>
        {(chosen) => (
          <div
            class={styles.popover}
            style={floatAt(chosen().x, chosen().y - 52, 190)}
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
            at={floatAt(editing()!.x, editing()!.y + 12, 300)}
            onSave={(text) => shelf.editNote(note().id, text)}
            onRemove={() => {
              shelf.removeNote(note().id);
              setEditing(undefined);
            }}
            onClose={() => setEditing(undefined)}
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
  const [text, setText] = createSignal(props.note.text);
  const [field, setField] = createSignal<HTMLTextAreaElement>();
  createEffect(field, (node) => node?.focus());
  return (
    <div class={styles.editor} style={props.at} data-no-notes>
      <q class={styles.quote}>{props.note.quote}</q>
      <textarea
        ref={setField}
        rows="4"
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
        <button
          type="button"
          class={styles.save}
          onClick={() => {
            props.onSave(text().trim());
            props.onClose();
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
}
