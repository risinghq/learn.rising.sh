// Small pieces several screens share.
import { For } from "solid-js";
import { SunIcon } from "./Icons";
import { INSTALL_URL } from "./install";
import { useReader } from "./reader";
import { toggleTheme } from "./theme";

/** A title as the course writes it: text between backticks is code. */
export function Ticks(props: { text: string }) {
  return (
    <For each={props.text.split("`")}>
      {(part, i) => (i() % 2 === 1 ? <code>{part}</code> : part)}
    </For>
  );
}

export function ThemeButton(props: { label: string; class?: string }) {
  return (
    <button
      type="button"
      class={["icon-btn quiet", props.class]}
      aria-label={props.label}
      title={props.label}
      onClick={toggleTheme}
    >
      <SunIcon />
    </button>
  );
}

/** What the public copy says where progress would be: how to get the real thing. */
export function ReadOnlyNote() {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <>
      {words().readOnlyLine}. <a href={INSTALL_URL}>{words().installRising}</a>{" "}
      {words().runBefore} <code>rising read {reader.course.slug}</code>{" "}
      {words().toDoExercises}
    </>
  );
}
