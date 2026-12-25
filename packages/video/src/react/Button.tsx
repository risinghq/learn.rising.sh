import { type Motions, moves } from "../kit/motion.ts";
import styles from "./Button.module.css";

/** Go down under the pointer and come back. */
export const presses = (start: number) => [
  moves(start - 0.08, { scale: 0.94 }, 0.08),
  moves(start + 0.04, { scale: 1 }, 0.16),
];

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
