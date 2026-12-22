import { For } from "solid-js";
import { cutFlags } from "@learn/course/flags";

/** Inline code with the markup the course compiler gives it. */
export function Code(props: { text: string }) {
  return (
    <code>
      <For
        each={cutFlags(props.text).map((text, i) => ({
          text,
          flag: i % 2 === 1,
        }))}
      >
        {(part) => (part.flag ? <span data-flag>{part.text}</span> : part.text)}
      </For>
    </code>
  );
}
