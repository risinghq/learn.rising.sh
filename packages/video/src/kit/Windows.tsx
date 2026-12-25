import type { JSX } from "@solidjs/web";
import { type Motions, moves } from "./motion.ts";
import styles from "./Windows.module.css";

const PICTURE = 1920;

/** Slide the row until the picture shows the window at `index`, counted from 0. */
export const shows = (start: number, index: number, duration = 0.6) =>
  moves(start, { x: -PICTURE * index }, duration);

/** Up to four pictures side by side. Only one is in view once the row settles. */
export function Windows(props: { ref?: Motions; children: JSX.Element }) {
  return (
    <div class={styles.windows} ref={props.ref}>
      {props.children}
    </div>
  );
}

export function Pane(props: { children: JSX.Element }) {
  return <div class={styles.pane}>{props.children}</div>;
}
