import { createEffect, createSignal, getOwner, runWithOwner } from "solid-js";
import { render } from "@solidjs/web";
import { fileUrl } from "@learn/course/layout";
import { useCourse } from "../lib/course-context";
import { CopyButton } from "./Copy";

export function Html(props: { html: string; class?: string }) {
  const course = useCourse();
  const [el, setEl] = createSignal<HTMLElement>();
  // An effect's apply phase has no owner; the copy buttons' roots belong to this component.
  const owner = getOwner();
  createEffect(
    () =>
      [el(), props.html, course.outline.slug, course.outline.revision] as const,
    ([node, , slug, revision]) => {
      if (!node) return;
      const disposers = [...node.querySelectorAll("pre")].map((pre) =>
        runWithOwner(owner, () => enhance(pre)),
      );
      for (const figure of node.querySelectorAll<HTMLElement>(
        "[data-figure]",
      )) {
        void drawFigure(slug, revision, figure);
      }
      return () => disposers.forEach((dispose) => dispose());
    },
  );
  return (
    <div ref={setEl} class={["prose", props.class]} innerHTML={props.html} />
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

function enhance(pre: HTMLPreElement): () => void {
  const wrap = document.createElement("div");
  wrap.className = "code";
  pre.replaceWith(wrap);
  wrap.appendChild(pre);
  pre.tabIndex = 0;
  const slot = wrap.appendChild(document.createElement("span"));
  return render(() => <CopyButton text={() => pre.textContent ?? ""} />, slot);
}
