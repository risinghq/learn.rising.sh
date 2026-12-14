import { Show } from "solid-js";
import { CheckIcon } from "./Icons";
import styles from "./Mark.module.css";

export type MarkState = "done" | "next" | "todo";

const CHECK = { sm: 10, md: 12, lg: 14 } as const;

export function Mark(props: {
  state: MarkState;
  size?: keyof typeof CHECK;
  class?: string;
}) {
  const size = () => props.size ?? "sm";
  return (
    <span
      class={[
        styles.mark,
        styles[size()],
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
        <CheckIcon size={CHECK[size()]} />
      </Show>
    </span>
  );
}
