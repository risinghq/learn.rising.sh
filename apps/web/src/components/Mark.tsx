import { Show } from "solid-js";
import { CheckIcon } from "./Icons";
import styles from "./Mark.module.css";

export type MarkState = "done" | "todo";

/** `current` marks the row the learner is on: its dot grows, and fills green once solved. */
export function Mark(props: {
  state: MarkState;
  current?: boolean;
  class?: string;
}) {
  return (
    <span class={[styles.box, props.class]}>
      <span
        class={[
          styles.dot,
          {
            [styles.done]: props.state === "done",
            [styles.current]: !!props.current,
          },
        ]}
        role={props.state === "done" ? "img" : undefined}
        aria-label={props.state === "done" ? "Solved" : undefined}
      >
        <Show when={props.state === "done"}>
          <CheckIcon size={props.current ? 12 : 10} />
        </Show>
      </span>
    </span>
  );
}
