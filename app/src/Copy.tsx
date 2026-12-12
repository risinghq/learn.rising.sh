import { For, Show, createSignal, onSettled } from "solid-js";
import { CheckIcon, CopyIcon } from "./Icons";

const SHOWN_MS = 1500;

/** An icon button that copies `text` and shows a check for a moment; `data-copied` marks it. */
export function CopyButton(props: {
  text: () => string;
  copy: string;
  copied: string;
}) {
  const [done, setDone] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));
  const copy = async () => {
    await navigator.clipboard.writeText(props.text());
    setDone(true);
    clearTimeout(timer);
    timer = setTimeout(() => setDone(false), SHOWN_MS);
  };
  return (
    <button
      type="button"
      class="copy"
      data-copied={done() ? "" : undefined}
      aria-label={done() ? props.copied : props.copy}
      title={done() ? props.copied : props.copy}
      onClick={copy}
    >
      <Show when={done()} fallback={<CopyIcon />}>
        <CheckIcon size={16} />
      </Show>
    </button>
  );
}

/** Shell commands the learner runs, one per line, with one copy button for all of them. */
export function Command(props: {
  lines: string[];
  copy: string;
  copied: string;
}) {
  return (
    <div class="cmd">
      <code>
        <For each={props.lines}>{(line) => <span>{line}</span>}</For>
      </code>
      <CopyButton
        text={() => props.lines.join("\n")}
        copy={props.copy}
        copied={props.copied}
      />
    </div>
  );
}
