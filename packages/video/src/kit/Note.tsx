import type { JSX } from "@solidjs/web";
import type { Motions } from "./motion.ts";
import styles from "./Note.module.css";

/** One short line beside a drawing. `class` places it. */
export function Note(props: {
  tone?: "good" | "bad" | "muted";
  class?: string;
  ref?: Motions;
  children: JSX.Element;
}) {
  return (
    <div
      class={[styles.note, props.tone && styles[props.tone], props.class]}
      ref={props.ref}
    >
      {props.children}
    </div>
  );
}
