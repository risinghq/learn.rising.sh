import { For, Show } from "solid-js";
import styles from "./Playground.module.css";

export type Tab = { name: string; label: string };

/** The id of a tab, which its panel names in `aria-labelledby`. */
export const tabId = (tabs: string, name: string) => `${tabs}-${name}`;

function destination(key: string, at: number, count: number) {
  if (key === "ArrowRight") return (at + 1) % count;
  if (key === "ArrowLeft") return (at - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
}

export function Tabs(props: {
  id: string;
  label: string;
  items: Tab[];
  selected: string;
  select: (name: string) => void;
  /** The id of the panel a tab shows. */
  panel: (name: string) => string;
  badge?: (name: string) => { count: number; unit: string } | undefined;
}) {
  const move = (event: KeyboardEvent) => {
    const names = props.items.map((item) => item.name);
    const to = destination(
      event.key,
      names.indexOf(props.selected),
      names.length,
    );
    if (to === undefined) return;

    event.preventDefault();
    props.select(names[to]!);
    document.getElementById(tabId(props.id, names[to]!))?.focus();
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
            id={tabId(props.id, item.name)}
            aria-selected={props.selected === item.name ? "true" : "false"}
            aria-controls={props.panel(item.name)}
            tabindex={props.selected === item.name ? 0 : -1}
            onClick={() => props.select(item.name)}
          >
            {item.label}
            <Show when={props.badge?.(item.name)}>
              {(badge) => (
                <span class={styles.badge}>
                  {badge().count}
                  <span class="visually-hidden"> {badge().unit}</span>
                </span>
              )}
            </Show>
          </button>
        )}
      </For>
    </div>
  );
}
