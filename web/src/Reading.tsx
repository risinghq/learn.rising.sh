import { createEffect, createSignal } from "solid-js";
import { render } from "@solidjs/web";
import { CopyButton } from "./Copy";
import { useReader } from "./reader";

/**
 * Course HTML compiled from Markdown. After it mounts, each code block becomes a `.code.is-source`
 * box with a copy button and each `[data-figure]` placeholder loads its figure script, which draws
 * into it.
 */
export function Html(props: { html: string; class?: string }) {
  const reader = useReader();
  const [el, setEl] = createSignal<HTMLElement>();
  createEffect(
    () => [el(), props.html] as const,
    ([node]) => {
      if (!node) return;
      const disposers = [...node.querySelectorAll("pre")].map((pre) =>
        enhance(pre, reader),
      );
      for (const figure of node.querySelectorAll<HTMLElement>(
        "[data-figure]",
      )) {
        const script = document.createElement("script");
        script.src = `${reader.base}/figures/${figure.dataset.figure}.js`;
        figure.after(script);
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
  wrap.className = "code is-source";
  pre.replaceWith(wrap);
  wrap.append(pre);
  pre.tabIndex = 0;
  const slot = document.createElement("span");
  wrap.append(slot);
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
