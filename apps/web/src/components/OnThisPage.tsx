import { For, createEffect, createSignal, onSettled } from "solid-js";
import { Ticks } from "./Ticks";
import styles from "./OnThisPage.module.css";

export type Heading = { id: string; title: string };

/** A heading counts as read once it passes this line, a little below the top of the window. */
const READ_LINE = 120;

function current(headings: Heading[]): string | undefined {
  let found = headings[0]?.id;
  for (const heading of headings) {
    const node = document.getElementById(heading.id);
    if (node && node.getBoundingClientRect().top <= READ_LINE)
      found = heading.id;
  }
  return found;
}

export function OnThisPage(props: { headings: Heading[] }) {
  const [active, setActive] = createSignal<string>();
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => setActive(current(props.headings)));
  };
  onSettled(() => {
    addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
    };
  });
  createEffect(
    () => props.headings,
    () => update(),
  );
  return (
    <nav class={styles.toc} aria-label="On this page">
      <p class={styles.title}>On this page</p>
      <ol class={styles.list}>
        <For each={props.headings}>
          {(heading) => (
            <li>
              <a
                class={styles.link}
                href={`#${heading.id}`}
                aria-current={active() === heading.id ? "location" : undefined}
              >
                <Ticks text={heading.title} />
              </a>
            </li>
          )}
        </For>
      </ol>
    </nav>
  );
}
