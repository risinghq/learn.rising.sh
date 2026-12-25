import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Card } from "./Card.tsx";
import styles from "./Code.module.css";
import { appears, type Motions } from "./motion.ts";

type Kind = "plain" | "comment" | "text" | "keyword" | "decorator";

const COMMENT = String.raw`#.*|\/\/.*`;
const TEXT = String.raw`"[^"]*"|'[^']*'`;
const KEYWORD = String.raw`\b(?:const|def|double|else|end|export|for|from|function|if|import|in|int|return|struct|void)\b`;
const DECORATOR = String.raw`@\w+`;
const TOKENS = new RegExp(
  `(${COMMENT})|(${TEXT})|(${KEYWORD})|(${DECORATOR})`,
  "g",
);

/** Cut code where its colour changes. */
function tokens(code: string) {
  const found: { text: string; kind: Kind }[] = [];
  let end = 0;

  for (const match of code.matchAll(TOKENS)) {
    const [text, comment, quoted, keyword] = match;
    if (match.index > end) {
      found.push({ text: code.slice(end, match.index), kind: "plain" });
    }
    const kind = comment
      ? "comment"
      : quoted
        ? "text"
        : keyword
          ? "keyword"
          : "decorator";
    found.push({ text, kind });
    end = match.index + text.length;
  }
  found.push({ text: code.slice(end), kind: "plain" });

  return found;
}

/** An editor window. Its `class` may set `--code-size` and `--code-line`. */
export function Code(props: {
  title: string;
  class?: string;
  ref?: Motions;
  children: JSX.Element;
}) {
  return (
    <Card title={props.title} class={props.class} ref={props.ref}>
      <div class={styles.body}>{props.children}</div>
    </Card>
  );
}

/** A run of code, with its own line breaks. It can be lit, and typed from `at`. */
export function Source(props: {
  /** When typing starts. Without it, the code is there from the start. */
  at?: number;
  /** Seconds per letter. */
  pace?: number;
  ref?: Motions;
  children: string;
}) {
  const letters = () =>
    tokens(props.children).flatMap(({ text, kind }) =>
      [...text].map((letter) => ({ letter, kind })),
    );

  return (
    <span class={styles.source} ref={props.ref}>
      <Show
        when={props.at !== undefined}
        fallback={
          <For each={tokens(props.children)}>
            {(token) => <span class={styles[token.kind]}>{token.text}</span>}
          </For>
        }
      >
        <For each={letters()}>
          {({ letter, kind }, index) => (
            <span
              class={styles[kind]}
              ref={appears((props.at ?? 0) + index() * (props.pace ?? 0.03))}
            >
              {letter}
            </span>
          )}
        </For>
      </Show>
    </span>
  );
}
