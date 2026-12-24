import type { Motions } from "./motion.ts";
import styles from "./Heading.module.css";

export function Heading(props: {
  class?: string;
  ref?: Motions;
  children: string;
}) {
  return (
    <h2 class={[styles.heading, props.class]} ref={props.ref}>
      {props.children}
    </h2>
  );
}
