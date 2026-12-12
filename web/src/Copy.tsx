import { createSignal, onSettled } from "solid-js";

const SHOWN_MS = 1500;

/** A button that copies `text` and says so for a moment; `data-copied` marks that moment. */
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
      class="code-copy"
      data-copied={done() ? "" : undefined}
      onClick={copy}
    >
      {done() ? props.copied : props.copy}
    </button>
  );
}

/** A shell command the learner runs, with its copy button in the corner. */
export function Command(props: { text: string; copy: string; copied: string }) {
  return (
    <div class="code">
      <pre tabindex="0">
        <code>{props.text}</code>
      </pre>
      <CopyButton
        text={() => props.text}
        copy={props.copy}
        copied={props.copied}
      />
    </div>
  );
}
