import { createSignal, For, Show } from "solid-js";
import { render } from "@solidjs/web";
import styles from "./Guess.module.css";

type Option = { html: string };

/** Replaces a `<ol>` + `<details data-answer="N">` pair with a pick-one question. */
export function mountGuess(details: HTMLElement): (() => void) | undefined {
  let list = details.previousElementSibling;
  while (list && !(list instanceof HTMLOListElement)) {
    list = list.previousElementSibling;
  }
  const answer = Number(details.dataset.answer);
  if (!(list instanceof HTMLOListElement) || !answer) return;
  const options: Option[] = [...list.children].map((li) => ({
    html: li.innerHTML,
  }));
  const explanation = [...details.children]
    .filter((child) => child.tagName !== "SUMMARY")
    .map((child) => child.outerHTML)
    .join("");
  const root = document.createElement("div");
  list.parentNode?.insertBefore(root, list);
  list.hidden = true;
  details.hidden = true;
  const dispose = render(
    () => <Guess options={options} answer={answer} explanation={explanation} />,
    root,
  );
  return () => {
    dispose();
    root.remove();
    list.hidden = false;
    details.hidden = false;
  };
}

function Guess(props: {
  options: Option[];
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
              <span class={styles.text} innerHTML={option.html} />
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
