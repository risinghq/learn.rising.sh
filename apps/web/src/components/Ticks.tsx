import { For } from "solid-js";

/** Titles mark code with backticks, as Markdown does. */
export function Ticks(props: { text: string }) {
  return (
    <For
      each={props.text
        .split("`")
        .map((text, i) => ({ text, code: i % 2 === 1 }))}
    >
      {(part) => (part.code ? <code>{part.text}</code> : part.text)}
    </For>
  );
}
