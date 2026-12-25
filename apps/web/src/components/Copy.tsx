import { For, Show, createSignal, onSettled } from "solid-js";
import { CheckIcon, CopyIcon } from "./Icons";
import styles from "./Copy.module.css";

const SHOWN_MS = 1500;

export function CopyButton(props: { text: () => string }) {
  const [done, setDone] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(timer));
  const copy = async () => {
    await navigator.clipboard.writeText(props.text());
    setDone(true);
    clearTimeout(timer);
    timer = setTimeout(() => setDone(false), SHOWN_MS);
  };
  const label = () => (done() ? "Copied" : "Copy");
  return (
    <>
      <button
        type="button"
        class={styles.copy}
        data-copied={done() ? "" : undefined}
        aria-label={label()}
        title={label()}
        onClick={copy}
      >
        <Show when={done()} fallback={<CopyIcon />}>
          <CheckIcon size={16} />
        </Show>
      </button>
      <span class="visually-hidden" role="status">
        {done() ? "Copied" : ""}
      </span>
    </>
  );
}

export function Command(props: {
  lines: string[];
  /** The lines are links to copy, not commands for a shell. */
  address?: boolean;
  class?: string;
}) {
  return (
    <div
      class={[
        styles.command,
        {
          [styles.single]: props.lines.length === 1,
          [styles.shell]: !props.address,
        },
        props.class,
      ]}
    >
      <code tabindex="0">
        <For each={props.lines}>{(line) => <span>{line}</span>}</For>
      </code>
      <CopyButton text={() => props.lines.join("\n")} />
    </div>
  );
}
