import { createEffect, createSignal, getOwner, runWithOwner } from "solid-js";
import { render } from "@solidjs/web";
import { CopyButton } from "./Copy";
import { useReader } from "./reader";

/**
 * Course HTML compiled from Markdown. After it mounts, each code block becomes a `.code` box
 * with a copy button and each `[data-figure]` placeholder loads its figure script, which draws
 * into it.
 */
export function Html(props: { html: string; class?: string }) {
  const reader = useReader();
  const [el, setEl] = createSignal<HTMLElement>();
  // An effect's apply phase has no owner; the copy buttons' roots belong to this component.
  const owner = getOwner();
  createEffect(
    () => [el(), props.html] as const,
    ([node]) => {
      if (!node) return;
      const disposers = [...node.querySelectorAll("pre")].map((pre) =>
        runWithOwner(owner, () => enhance(pre, reader)),
      );
      for (const figure of node.querySelectorAll<HTMLElement>(
        "[data-figure]",
      )) {
        const script = document.createElement("script");
        script.src = `${reader.base}/figures/${figure.dataset.figure}.js`;
        figure.insertAdjacentElement("afterend", script);
      }
      return () => disposers.forEach((dispose) => dispose());
    },
  );
  return (
    <div ref={setEl} class={["prose", props.class]} innerHTML={props.html} />
  );
}

function enhance(
  pre: HTMLPreElement,
  reader: ReturnType<typeof useReader>,
): () => void {
  const wrap = document.createElement("div");
  wrap.className = "code";
  pre.replaceWith(wrap);
  wrap.appendChild(pre);
  pre.tabIndex = 0;
  const slot = wrap.appendChild(document.createElement("span"));
  return render(
    () => (
      <CopyButton
        text={() => pre.textContent ?? ""}
        copy={reader.words.copy}
        copied={reader.words.copied}
      />
    ),
    slot,
  );
}
