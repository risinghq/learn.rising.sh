import { PointerIcon } from "./Icons.tsx";
import type { Motions } from "./motion.ts";
import styles from "./Cursor.module.css";

/** The mouse pointer. Its tip starts at the top left of the picture. */
export function Cursor(props: { ref?: Motions }) {
  return (
    <div class={styles.cursor} ref={props.ref}>
      <PointerIcon />
    </div>
  );
}
