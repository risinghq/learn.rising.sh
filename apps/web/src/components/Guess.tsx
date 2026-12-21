import { createSignal, For, Show } from "solid-js";
import styles from "./Guess.module.css";

/** `answer` counts from 1. The options and the explanation are HTML. */
export function Guess(props: {
  options: string[];
  answer: number;
  explanation: string;
}) {
  const [picked, setPicked] = createSignal<number>();
  const right = () => picked() === props.answer;
  const state = (n: number) => {
    if (picked() === undefined) return "idle";
    if (n === props.answer) return "right";
    return n === picked() ? "wrong" : "rest";
  };
  return (
    <div class={styles.guess}>
      <div class={styles.options} role="group" aria-label="Pick one">
        <For each={props.options}>
          {(option, index) => (
            <button
              type="button"
              class={styles.option}
              data-state={state(index() + 1)}
              disabled={picked() !== undefined}
              aria-pressed={picked() === index() + 1 ? "true" : "false"}
              onClick={() => setPicked(index() + 1)}
            >
              <span class={styles.number}>{index() + 1}</span>
              <span class={styles.text} innerHTML={option} />
            </button>
          )}
        </For>
      </div>
      <Show when={picked() !== undefined}>
        <div class={styles.verdict} data-right={right()} role="status">
          <div class={styles.head}>
            <strong>{right() ? "Right." : "Not quite."}</strong>
            <Show when={!right()}>
              <span>Option {props.answer} is the answer.</span>
            </Show>
            <button
              type="button"
              class={styles.again}
              onClick={() => setPicked(undefined)}
            >
              Try again
            </button>
          </div>
          <div class={styles.why} innerHTML={props.explanation} />
        </div>
      </Show>
    </div>
  );
}
