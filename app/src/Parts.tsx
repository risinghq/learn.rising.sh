// Small pieces several screens share.
import { For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ArrowIcon, SunIcon } from "./Icons";
import { INSTALL_URL } from "./install";
import { useReader } from "./reader";
import { toggleTheme } from "./theme";

/** A title as the course writes it: text between backticks is code. */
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

export function ThemeButton(props: { label: string }) {
  return (
    <button
      type="button"
      class="icon-btn"
      aria-label={props.label}
      title={props.label}
      onClick={toggleTheme}
    >
      <SunIcon />
    </button>
  );
}

/** The screen's one way forward: a small verb over the place it leads, and an arrow. */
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

/** Where the public copy would show progress: a pointer to the install steps. */
export function GetRising() {
  const reader = useReader();
  return (
    <Show when={!reader.progress}>
      <p class="get-rising">
        {reader.words.noRisingBefore}{" "}
        <a href={INSTALL_URL}>{reader.words.noRisingLink}</a>
      </p>
    </Show>
  );
}

type PagerLink = { href: string; title: JSX.Element };

/** The previous and next page at the end of a lesson or exercise. */
export function Pager(props: { previous?: PagerLink; next?: PagerLink }) {
  const reader = useReader();
  return (
    <nav class="pager">
      <Show when={props.previous}>
        {(link) => (
          <a class="pager-link" rel="prev" href={link().href}>
            <span class="pager-label">← {reader.words.previous}</span>
            <span class="pager-title">{link().title}</span>
          </a>
        )}
      </Show>
      <Show when={props.next}>
        {(link) => (
          <a class="pager-link pager-next" rel="next" href={link().href}>
            <span class="pager-label">{reader.words.next} →</span>
            <span class="pager-title">{link().title}</span>
          </a>
        )}
      </Show>
    </nav>
  );
}
