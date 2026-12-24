import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Card } from "./Card.tsx";
import { appears, type Motion, type Motions } from "./motion.ts";
import styles from "./Terminal.module.css";

/** A terminal window. Its `class` may set `--terminal-size` and `--terminal-line`. */
export function Terminal(props: {
  title: string;
  class?: string;
  ref?: Motions;
  /** Moves the text up once it is longer than the window. */
  scroll?: Motions;
  children: JSX.Element;
}) {
  return (
    <Card title={props.title} class={props.class} ref={props.ref}>
      <div class={styles.screen}>
        <div class={styles.body} ref={props.scroll}>
          {props.children}
        </div>
      </div>
    </Card>
  );
}

/** A command typed letter by letter, or pasted when `pace` is 0. */
export function Command(props: {
  at: number;
  /** Seconds per letter. */
  pace: number;
  /** When the prompt shows. It is a moment before the command by default. */
  prompt?: number;
  children: string;
}) {
  return (
    <div class={styles.line} ref={appears(props.prompt ?? props.at - 0.25)}>
      <span class={styles.prompt}>$</span>{" "}
      <For each={[...props.children]}>
        {(letter, index) => (
          <span ref={appears(props.at + index() * props.pace)}>{letter}</span>
        )}
      </For>
    </div>
  );
}

/** What a command prints: it appears, and never slides. */
export function Output(props: {
  at: number;
  /** Seconds between two lines. */
  step?: number;
  lines: string[];
  tone?: "good" | "bad";
  /** Start each line with the tick of a passed check. */
  ticked?: boolean;
  /** What else each line does, from the first one down. */
  motions?: (line: number) => Motion[];
}) {
  const motion = (line: number) => [
    appears(props.at + line * (props.step ?? 0)),
    ...(props.motions?.(line) ?? []),
  ];

  return (
    <For each={props.lines}>
      {(line, index) => (
        <div
          class={[styles.line, props.tone && styles[props.tone]]}
          ref={motion(index())}
        >
          <Show when={props.ticked}>
            <span class={styles.tick}>✓</span>{" "}
          </Show>
          {line}
        </div>
      )}
    </For>
  );
}
