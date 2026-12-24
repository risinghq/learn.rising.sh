import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";
import { Card } from "./Card.tsx";
import { appears, lights, type Motions } from "./motion.ts";
import styles from "./Terminal.module.css";

/** A terminal window. Its `class` may set `--terminal-size` and `--terminal-line`. */
export function Terminal(props: {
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

/** A command typed letter by letter. The prompt shows a moment before. */
export function Command(props: {
  at: number;
  /** Seconds per letter. */
  pace: number;
  children: string;
}) {
  return (
    <div class={styles.line} ref={appears(props.at - 0.25)}>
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
  /** When each line lights up, from the first one down. */
  lit?: (line: number) => number;
}) {
  const motion = (line: number) => [
    appears(props.at + line * (props.step ?? 0)),
    ...(props.lit ? [lights(props.lit(line), 0.12)] : []),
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
