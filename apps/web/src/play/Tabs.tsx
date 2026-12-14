import { For, Show } from "solid-js";
import styles from "./Playground.module.css";

export type Tab = { name: string; label: string };

export function Tabs(props: {
  label: string;
  items: Tab[];
  selected: string;
  select: (name: string) => void;
  badge?: (name: string) => number | undefined;
}) {
  const move = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const names = props.items.map((item) => item.name);
    const at = names.indexOf(props.selected);
    const next = names[(at + step + names.length) % names.length]!;
    props.select(next);
    const list = event.currentTarget as HTMLElement;
    list.querySelector<HTMLElement>(`[data-name="${next}"]`)?.focus();
  };
  return (
    <div
      class={styles.tabs}
      role="tablist"
      aria-label={props.label}
      onKeyDown={move}
    >
      <For each={props.items}>
        {(item) => (
          <button
            type="button"
            role="tab"
            data-name={item.name}
            aria-selected={props.selected === item.name ? "true" : "false"}
            tabindex={props.selected === item.name ? 0 : -1}
            onClick={() => props.select(item.name)}
          >
            {item.label}
            <Show when={props.badge?.(item.name)}>
              {(count) => <span class={styles.badge}>{count()}</span>}
            </Show>
          </button>
        )}
      </For>
    </div>
  );
}
