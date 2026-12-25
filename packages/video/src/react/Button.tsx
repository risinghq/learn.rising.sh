import type { Motions } from "../kit/motion.ts";
import styles from "./Button.module.css";

/** A button of the learner's page. */
export function Button(props: {
  class?: string;
  ref?: Motions;
  children: string;
}) {
  return (
    <div class={[styles.button, props.class]} ref={props.ref}>
      {props.children}
    </div>
  );
}
