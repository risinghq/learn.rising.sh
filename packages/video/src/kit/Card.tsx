import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import type { Motions } from "./motion.ts";
import styles from "./Card.module.css";

/** A white window. `class` places it. */
export function Card(props: {
  title?: string;
  /** What sits at the far end of the title bar. */
  aside?: JSX.Element;
  class?: string;
  ref?: Motions;
  children: JSX.Element;
}) {
  return (
    <div class={[styles.card, props.class]} ref={props.ref}>
      <Show when={props.title}>
        <div class={styles.head}>
          <span>{props.title}</span>
          <span>{props.aside}</span>
        </div>
      </Show>
      {props.children}
    </div>
  );
}
