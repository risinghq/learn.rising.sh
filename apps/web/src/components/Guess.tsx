import { createSignal, For, Show } from "solid-js";
import styles from "./Guess.module.css";

type State = "idle" | "right" | "wrong" | "rest";

/** What the colour of an option says, for someone who does not see it. */
const SPOKEN: Partial<Record<State, string>> = {
  right: "Right answer",
  wrong: "Wrong answer",
};

/** `answer` counts from 1. The options and the explanation are HTML. */
export function Guess(props: {
  options: string[];
  answer: number;
  explanation: string;
}) {
  const [picked, setPicked] = createSignal<number>();
  const right = () => picked() === props.answer;
  const state = (n: number): State => {
    if (picked() === undefined) return "idle";
    if (n === props.answer) return "right";
    return n === picked() ? "wrong" : "rest";
  };
  let choices: HTMLElement | undefined;
  const pick = (n: number) => {
    if (picked() === undefined) setPicked(n);
  };
  /** The button that asks for it goes away, so the focus returns to the old pick. */
  const again = () => {
    const old = choices?.children[picked()! - 1];
    if (old instanceof HTMLElement) old.focus();
    setPicked(undefined);
  };
  return (
    <div class={styles.guess}>
      <div
        ref={(node) => (choices = node)}
        class={styles.options}
        role="group"
        aria-label="Pick one"
      >
        <For each={props.options}>
          {(option, index) => (
            <button
              type="button"
              class={styles.option}
              data-state={state(index() + 1)}
              aria-disabled={picked() === undefined ? undefined : "true"}
              aria-pressed={picked() === index() + 1 ? "true" : "false"}
              onClick={() => pick(index() + 1)}
            >
              <span class={styles.number}>{index() + 1}</span>
              <span class={styles.text} innerHTML={option} />
              <Show when={SPOKEN[state(index() + 1)]}>
                {(words) => <span class="visually-hidden">{words()}</span>}
              </Show>
            </button>
          )}
        </For>
      </div>
      <div role="status">
        <Show when={picked() !== undefined}>
          <div class={styles.verdict} data-right={right()}>
            <div class={styles.head}>
              <strong>{right() ? "Right." : "Not quite."}</strong>
              <Show when={!right()}>
                <span>Option {props.answer} is the answer.</span>
              </Show>
              <button type="button" class={styles.again} onClick={again}>
                Try again
              </button>
            </div>
            <div class={styles.why} innerHTML={props.explanation} />
          </div>
        </Show>
      </div>
    </div>
  );
}
