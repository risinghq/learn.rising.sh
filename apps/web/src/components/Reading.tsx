import { createEffect, createSignal, getOwner, runWithOwner } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import { fileUrl } from "@learn/course/layout";
import { useCourse } from "../lib/course-context";
import { mountGit } from "../play/GitPlayground";
import { mountPlayground } from "../play/Playground";
import { CopyButton } from "./Copy";
import { mountAnswer } from "./Answer";
import { mountGuess } from "./Guess";
import styles from "./Reading.module.css";

export function Article(props: { children: JSX.Element }) {
  return (
    <article class={styles.read} data-annotatable>
      {props.children}
    </article>
  );
}

/** Lesson text written as JSX, with the styles compiled Markdown gets. */
export function Prose(props: { children: JSX.Element }) {
  return <div class={styles.prose}>{props.children}</div>;
}

export function Html(props: { html: string; lede?: boolean; class?: string }) {
  const course = useCourse();
  const [el, setEl] = createSignal<HTMLElement>();
  // An effect's apply phase has no owner; the copy buttons' roots belong to this component.
  const owner = getOwner();
  createEffect(
    () =>
      [el(), props.html, course.outline.slug, course.outline.revision] as const,
    ([node, , slug, revision]) => {
      if (!node) return;
      const disposers = [
        ...[...node.querySelectorAll<HTMLElement>("[data-code]")].map((frame) =>
          runWithOwner(owner, () => enhance(frame)),
        ),
        ...[...node.querySelectorAll<HTMLElement>("[data-playground]")].map(
          (root, index) =>
            runWithOwner(owner, () => mountPlayground(root, index)),
        ),
        ...[...node.querySelectorAll<HTMLElement>("[data-git]")].map((root) =>
          runWithOwner(owner, () => mountGit(root)),
        ),
        ...[
          ...node.querySelectorAll<HTMLElement>(
            "details[data-answer]:not([data-kind])",
          ),
        ].map((root) => runWithOwner(owner, () => mountGuess(root))),
        ...[...node.querySelectorAll<HTMLElement>("details[data-kind]")].map(
          (root) => runWithOwner(owner, () => mountAnswer(root, slug)),
        ),
      ];
      for (const figure of node.querySelectorAll<HTMLElement>(
        "[data-figure]",
      )) {
        void drawFigure(slug, revision, figure);
      }
      return () => disposers.forEach((dispose) => dispose?.());
    },
  );
  return (
    <div
      ref={setEl}
      class={[styles.prose, { [styles.lede]: props.lede }, props.class]}
      innerHTML={props.html}
    />
  );
}

async function drawFigure(
  course: string,
  revision: string,
  root: HTMLElement,
): Promise<void> {
  const url = fileUrl(course, revision, `figures/${root.dataset.figure}.js`);
  const figure = (await import(/* @vite-ignore */ url)) as {
    default: (root: HTMLElement) => void;
  };
  figure.default(root);
}

function enhance(frame: HTMLElement): () => void {
  const pre = frame.querySelector("pre")!;
  const slot = (frame.querySelector("[data-bar]") ?? frame).appendChild(
    document.createElement("span"),
  );
  slot.className = styles.copySlot;
  return render(() => <CopyButton text={() => pre.textContent ?? ""} />, slot);
}
