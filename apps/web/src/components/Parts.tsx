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

type PagerLink = { href: string; title: JSX.Element };

export function Pager(props: { previous?: PagerLink; next?: PagerLink }) {
  return (
    <nav class="pager">
      <Show when={props.previous}>
        {(link) => (
          <a class="pager-link" rel="prev" href={link().href}>
            <span class="pager-label">← Previous</span>
            <span class="pager-title">{link().title}</span>
          </a>
        )}
      </Show>
      <Show when={props.next}>
        {(link) => (
          <a class="pager-link pager-next" rel="next" href={link().href}>
            <span class="pager-label">Next →</span>
            <span class="pager-title">{link().title}</span>
          </a>
        )}
      </Show>
    </nav>
  );
}
