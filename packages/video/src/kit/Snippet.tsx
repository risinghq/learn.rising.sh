import type { JSX } from "@solidjs/web";
import styles from "./Snippet.module.css";

/** A command someone tells you to run. */
export function Snippet(props: { children: JSX.Element }) {
  return <span class={styles.snippet}>{props.children}</span>;
}

/** The part of a command that destroys work. */
export function Danger(props: { children: string }) {
  return <span class={styles.danger}>{props.children}</span>;
}
