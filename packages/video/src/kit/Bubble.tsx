import { Show } from "solid-js";
import type { Motions } from "./motion.ts";
import styles from "./Bubble.module.css";

/** Something the learner asks. `pasted` is what they put under it. */
export function Bubble(props: {
  pasted?: string;
  class?: string;
  ref?: Motions;
  children: string;
}) {
  return (
    <div class={[styles.bubble, props.class]} ref={props.ref}>
      {props.children}
      <Show when={props.pasted}>
        <div class={styles.pasted}>{props.pasted}</div>
      </Show>
    </div>
  );
}
