import { useNavigate } from "@solidjs/router";
import { rank, type Hit } from "@learn/course/search";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Loading,
  onSettled,
  Show,
} from "solid-js";
import { getSearchIndex } from "../lib/courses";
import { CloseIcon, SearchIcon } from "./Icons";
import { Ticks } from "./Ticks";
import styles from "./Search.module.css";

const KIND = {
  course: "Course",
  lesson: "Lesson",
  section: "Section",
  exercise: "Exercise",
};

function typing(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      /^(input|textarea|select)$/i.test(target.tagName))
  );
}

function opener(open: () => void): (event: KeyboardEvent) => void {
  return (event) => {
    const chord = (event.ctrlKey || event.metaKey) && event.key === "k";
    const slash = event.key === "/" && !typing(event.target);
    if (!chord && !slash) return;
    event.preventDefault();
    open();
  };
}

/** A button in the header and a dialog behind it. `/` and Ctrl or Cmd+K open it from anywhere. */
export function Search() {
  const [open, setOpen] = createSignal(false);
  const [dialog, setDialog] = createSignal<HTMLDialogElement>();
  createEffect(
    () => ({ open: open(), node: dialog() }),
    ({ open: wanted, node }) => {
      if (!node) return;
      if (wanted && !node.open) node.showModal();
      if (!wanted && node.open) node.close();
    },
  );
  onSettled(() => {
    const listen = opener(() => setOpen(true));
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  });
  return (
    <>
      <button
        type="button"
        class={styles.trigger}
        aria-label="Search"
        aria-keyshortcuts="/"
        onClick={() => setOpen(true)}
      >
        <SearchIcon />
        <span class={styles.label}>Search</span>
        <kbd class={styles.key} aria-hidden="true">
          /
        </kbd>
      </button>
      <dialog
        ref={setDialog}
        class={styles.dialog}
        aria-label="Search"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <Show when={open()}>
          <Panel close={() => setOpen(false)} />
        </Show>
      </dialog>
    </>
  );
}

function Panel(props: { close: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = createSignal("");
  const [count, setCount] = createSignal(0);
  const [active, setActive] = createSignal(() => {
    query();
    return 0;
  });
  return (
    <div class={styles.panel}>
      <div class={styles.field}>
        <SearchIcon />
        <input
          class={styles.input}
          type="search"
          role="combobox"
          aria-label="Search lessons, exercises and commands"
          aria-expanded={count() > 0 ? "true" : "false"}
          aria-controls="search-results"
          aria-activedescendant={
            count() > 0 ? `search-hit-${active()}` : undefined
          }
          placeholder="Lessons, exercises, commands"
          autocomplete="off"
          spellcheck="false"
          autofocus
          value={query()}
          onInput={(event) => setQuery(event.currentTarget.value)}
        />
        <button
          type="button"
          class={["icon-button", styles.close]}
          aria-label="Close search"
          onClick={() => props.close()}
        >
          <CloseIcon />
        </button>
      </div>
      <Loading fallback={<p class={styles.note}>Loading…</p>}>
        <Results
          query={query()}
          active={active()}
          move={(by, total) =>
            setActive((value) => (value + by + total) % Math.max(total, 1))
          }
          go={(hit) => {
            props.close();
            navigate(hit.href);
          }}
          onCount={setCount}
        />
      </Loading>
    </div>
  );
}

function Results(props: {
  query: string;
  active: number;
  move: (by: number, count: number) => void;
  go: (hit: Hit) => void;
  onCount: (count: number) => void;
}) {
  const index = createMemo(() => getSearchIndex());
  const hits = createMemo(() =>
    props.query.trim()
      ? rank(index(), props.query)
      : index().filter((hit) => hit.kind === "course"),
  );
  const key = (event: KeyboardEvent) => {
    const count = hits().length;
    if (event.key === "ArrowDown") props.move(1, count);
    else if (event.key === "ArrowUp") props.move(-1, count);
    else if (event.key === "Enter") {
      const hit = hits()[props.active];
      if (!hit) return;
      props.go(hit);
    } else return;
    event.preventDefault();
  };
  onSettled(() => {
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  createEffect(
    () => props.active,
    (at) => {
      document
        .getElementById(`search-hit-${at}`)
        ?.scrollIntoView({ block: "nearest" });
    },
  );
  createEffect(
    () => hits().length,
    (count) => {
      props.onCount(count);
    },
  );
  return (
    <>
      <div role="status">
        <Show when={hits().length === 0}>
          <p class={styles.note}>
            Nothing matches <strong>{props.query.trim()}</strong>.
          </p>
        </Show>
      </div>
      <div
        class={styles.results}
        id="search-results"
        role="listbox"
        aria-label="Results"
        hidden={hits().length === 0}
      >
        <For each={hits()}>
          {(hit, at) => (
            <a
              id={`search-hit-${at()}`}
              role="option"
              aria-selected={at() === props.active ? "true" : "false"}
              class={styles.hit}
              href={hit.href}
              tabindex="-1"
              onClick={(event) => {
                event.preventDefault();
                props.go(hit);
              }}
            >
              <span class={styles.kind}>{KIND[hit.kind]}</span>
              <span class={styles.title}>
                <Ticks text={hit.title} />
              </span>
              <span class={styles.place}>{hit.place}</span>
            </a>
          )}
        </For>
      </div>
    </>
  );
}
