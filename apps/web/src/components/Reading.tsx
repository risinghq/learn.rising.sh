import { createEffect, createSignal, getOwner, runWithOwner } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import { CopyButton } from "./Copy";
import styles from "./Reading.module.css";

export function Article(props: { children: JSX.Element }) {
  return (
    <article class={styles.read} data-annotatable>
      {props.children}
    </article>
  );
}

/** Lesson text written as JSX, with the styles compiled Markdown gets. */
export function Prose(props: { lede?: boolean; children: JSX.Element }) {
  return (
    <div class={[styles.prose, { [styles.lede]: props.lede }]}>
      {props.children}
    </div>
  );
}

/** Compiled Markdown that stands alone. */
export function Html(props: { html: string; class?: string }) {
  return <Markup html={props.html} class={[styles.prose, props.class]} />;
}

/** Compiled Markdown between other blocks of a `Prose`. */
export function Passage(props: { html: string }) {
  return <Markup html={props.html} class={styles.passage} />;
}

function Markup(props: { html: string; class: JSX.ClassValue }) {
  const [el, setEl] = createSignal<HTMLElement>();
  // An effect's apply phase has no owner; the copy buttons' roots belong to this component.
  const owner = getOwner();
  createEffect(
    () => [el(), props.html] as const,
    ([node]) => {
      if (!node) return;
      const disposers = [
        ...node.querySelectorAll<HTMLElement>("[data-code]"),
      ].map((frame) => runWithOwner(owner, () => enhance(frame)));
      return () => disposers.forEach((dispose) => dispose?.());
    },
  );
  return <div ref={setEl} class={props.class} innerHTML={props.html} />;
}

function enhance(frame: HTMLElement): () => void {
  const pre = frame.querySelector("pre")!;
  const slot = (frame.querySelector("[data-bar]") ?? frame).appendChild(
    document.createElement("span"),
  );
  slot.className = styles.copySlot;
  return render(() => <CopyButton text={() => pre.textContent ?? ""} />, slot);
}
