import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec, type Extension } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import type { Files } from "./protocol";

export type Editor = {
  show(name: string): void;
  load(files: Files): void;
  destroy(): void;
};

const theme = EditorView.theme({
  "&": { height: "100%", background: "transparent", color: "var(--text)" },
  "&.cm-focused": { outline: "none" },
  // The gutter is painted at z-index 200 and would cover an outline of the editor itself.
  "&.cm-focused::after": {
    content: '""',
    position: "absolute",
    inset: "0",
    zIndex: "201",
    border: "2px solid var(--accent)",
    pointerEvents: "none",
  },
  ".cm-scroller": { font: "inherit" },
  // The gutter stays in place while a long line scrolls under it.
  ".cm-gutters": {
    background: "var(--sunk)",
    border: "0",
    color: "var(--text3)",
  },
  ".cm-activeLine, .cm-activeLineGutter": {
    background: "color-mix(in oklab, var(--line), transparent 50%)",
  },
  ".cm-cursor": { borderLeftColor: "var(--text)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
    {
      background: "var(--accent-soft)",
    },
});

const highlight = HighlightStyle.define([
  {
    tag: [tags.keyword, tags.operatorKeyword, tags.modifier],
    color: "var(--code-keyword)",
  },
  {
    tag: [tags.string, tags.special(tags.string)],
    color: "var(--code-string)",
  },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--code-constant)" },
  {
    tag: [tags.tagName, tags.typeName, tags.className],
    color: "var(--code-name)",
  },
  { tag: [tags.attributeName, tags.propertyName], color: "var(--code-quiet)" },
  { tag: tags.comment, color: "var(--code-comment)", fontStyle: "italic" },
]);

function language(name: string): Extension {
  if (name.endsWith(".css")) return css();
  if (name.endsWith(".py")) return python();
  return javascript({ jsx: true });
}

/** One view whose state swaps per file, so each file keeps its own undo history. */
export function createEditor(
  parent: HTMLElement,
  files: Files,
  first: string,
  change: (name: string, code: string) => void,
  run: () => void,
): Editor {
  let current = first;
  let states: Record<string, EditorState> = {};
  const listener = EditorView.updateListener.of((update) => {
    if (update.docChanged) change(current, update.state.doc.toString());
  });
  const runKey = Prec.highest(
    keymap.of([
      {
        key: "Mod-Enter",
        run: () => {
          run();
          return true;
        },
      },
    ]),
  );
  const load = (next: Files) => {
    states = Object.fromEntries(
      Object.entries(next).map(([name, code]) => [
        name,
        EditorState.create({
          doc: code,
          extensions: [
            basicSetup,
            theme,
            syntaxHighlighting(highlight),
            language(name),
            EditorView.contentAttributes.of({
              "aria-label": `Code of ${name}`,
              // The scroller takes no focus itself, so the text must be in the tab order.
              tabindex: "0",
            }),
            listener,
            runKey,
          ],
        }),
      ]),
    );
  };
  load(files);
  const view = new EditorView({ parent, state: states[current] });
  return {
    show(name) {
      if (name === current) return;
      states[current] = view.state;
      current = name;
      view.setState(states[name]!);
    },
    load(next) {
      load(next);
      view.setState(states[current]!);
    },
    destroy: () => view.destroy(),
  };
}
