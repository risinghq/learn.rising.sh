import { For } from "solid-js";
import { Code } from "./Code";

/** Titles mark code with backticks, as Markdown does. */
export function Ticks(props: { text: string }) {
  return (
    <For
      each={props.text
        .split("`")
        .map((text, i) => ({ text, code: i % 2 === 1 }))}
    >
      {(part) => (part.code ? <Code text={part.text} /> : part.text)}
    </For>
  );
}
