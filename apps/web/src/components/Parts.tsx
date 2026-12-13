import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useCourse } from "../lib/course-context";
import { INSTALL_URL } from "../lib/install";
import { toggleTheme } from "../lib/theme";
import { ArrowIcon, SunIcon } from "./Icons";

/** Text between backticks is code. */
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

export function ThemeButton() {
  return (
    <button
      type="button"
      class="icon-btn"
      aria-label="Switch theme"
      title="Switch theme"
      onClick={toggleTheme}
    >
      <SunIcon />
    </button>
  );
}

export function GoButton(props: {
  href: string;
  label: string;
  children: JSX.Element;
}) {
  return (
    <a class="go" href={props.href}>
      <span class="go-text">
        <span class="go-label">{props.label}</span>
        <span class="go-title">{props.children}</span>
      </span>
      <ArrowIcon />
    </a>
  );
}

/** Shown where progress would be when nobody is signed in. */
export function GetRising() {
  const course = useCourse();
  return (
    <Show when={!course.progress}>
      <p class="get-rising">
        Don't have rising yet?{" "}
        <a href={INSTALL_URL}>Install it with one command.</a>
      </p>
    </Show>
  );
}

export function Meter(props: { percent: number }) {
  return (
    <div class="meter" data-full={props.percent === 100 ? "" : undefined}>
      <div class="meter-track">
        <div class="meter-fill" style={{ "--pct": `${props.percent}%` }} />
      </div>
      <span>
        <b>{props.percent}%</b> complete
      </span>
    </div>
  );
}
