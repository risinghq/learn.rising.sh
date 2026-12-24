import type { Motions } from "./motion.ts";
import styles from "./Cursor.module.css";

/**
 * The arrow of a desktop. Its tip starts at the top left corner of the picture.
 * Let it come in from an edge and leave by one: a mouse never fades.
 */
export function Cursor(props: { ref?: Motions }) {
  return (
    <svg
      class={styles.cursor}
      viewBox="0 0 12 19"
      aria-hidden="true"
      ref={props.ref}
    >
      <path d="M0 0V16.6L3.8 13L6.3 18.8L9 17.6L6.5 11.9H11.8Z" />
    </svg>
  );
}
