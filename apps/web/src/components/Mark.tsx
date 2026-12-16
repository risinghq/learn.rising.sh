import { Show } from "solid-js";
import { CheckIcon } from "./Icons";
import styles from "./Mark.module.css";

export type MarkState = "done" | "next" | "todo";

/** `current` marks the row the learner is on; it adds the ring and keeps the solved state visible. */
export function Mark(props: {
  state: MarkState;
  current?: boolean;
  class?: string;
}) {
  return (
    <span
      class={[
        styles.mark,
        {
          [styles.done]: props.state === "done",
          [styles.next]:
            props.state === "next" ||
            (!!props.current && props.state === "todo"),
          [styles.here]: !!props.current && props.state === "done",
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
