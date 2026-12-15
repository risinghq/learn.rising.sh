import { Show } from "solid-js";
import { CheckIcon } from "./Icons";
import styles from "./Mark.module.css";

export type MarkState = "done" | "next" | "todo";

export function Mark(props: { state: MarkState; class?: string }) {
  return (
    <span
      class={[
        styles.mark,
        {
          [styles.done]: props.state === "done",
          [styles.next]: props.state === "next",
        },
        props.class,
      ]}
      role={props.state === "done" ? "img" : undefined}
      aria-label={props.state === "done" ? "Solved" : undefined}
    >
      <Show when={props.state === "done"}>
        <CheckIcon size={12} />
      </Show>
    </span>
  );
}
