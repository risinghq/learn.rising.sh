import { Show } from "solid-js";
import type { Motions } from "./motion.ts";
import styles from "./Bubble.module.css";

/** Something the learner asks. `quote` is what they pasted with it. */
export function Bubble(props: {
  quote?: string;
  class?: string;
  ref?: Motions;
  children: string;
}) {
  return (
    <div class={[styles.bubble, props.class]} ref={props.ref}>
      {props.children}
      <Show when={props.quote}>
        <div class={styles.quote}>{props.quote}</div>
      </Show>
    </div>
  );
}
