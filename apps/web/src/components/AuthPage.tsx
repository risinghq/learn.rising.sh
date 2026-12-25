import type { JSX } from "@solidjs/web";
import { AlertIcon, CheckIcon } from "./Icons";
import { SiteHeader } from "./SiteHeader";
import styles from "./AuthPage.module.css";

export function AuthPage(props: { children: JSX.Element }) {
  return (
    <>
      <SiteHeader account={false} />
      <main id="main" class={styles.page}>
        <div class={styles.box}>{props.children}</div>
      </main>
    </>
  );
}

export function AuthHead(props: { title: string; children: JSX.Element }) {
  return (
    <div class={styles.head}>
      <h1>{props.title}</h1>
      <p>{props.children}</p>
    </div>
  );
}

export function AuthBadge(props: { tone: "good" | "bad" }) {
  return (
    <span class={[styles.badge, styles[props.tone]]}>
      {props.tone === "good" ? <CheckIcon size={24} /> : <AlertIcon />}
    </span>
  );
}
