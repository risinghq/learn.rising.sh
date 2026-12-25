import type { JSX } from "@solidjs/web";
import styles from "./Stack.module.css";

/** Things that take turns in one place, as an old value and the new one. */
export function Stack(props: { children: JSX.Element }) {
  return <span class={styles.stack}>{props.children}</span>;
}
