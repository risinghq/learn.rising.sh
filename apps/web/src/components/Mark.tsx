import { Show } from "solid-js";
import { CheckIcon } from "./Icons";
import styles from "./Mark.module.css";

export type MarkState = "done" | "next" | "todo";

export function Mark(props: {
  state: MarkState;
  big?: boolean;
  class?: string;
}) {
  return (
    <span
      class={[
        styles.mark,
        {
          [styles.done]: props.state === "done",
          [styles.next]: props.state === "next",
          [styles.big]: props.big,
        },
        props.class,
      ]}
      role={props.state === "done" ? "img" : undefined}
      aria-label={props.state === "done" ? "Solved" : undefined}
    >
      <Show when={props.state === "done"}>
        <CheckIcon size={props.big ? 12 : 10} />
      </Show>
    </span>
  );
}
