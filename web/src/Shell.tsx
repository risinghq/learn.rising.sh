import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { exercises, tasks, units, type Lesson, type UnitView } from "./course";
import { CheckIcon, HomeIcon, MenuIcon, UpIcon } from "./Icons";
import { ThemeButton, Ticks } from "./Parts";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import type { Words } from "./words";

/** Where the reader is inside the course, so the sidebar can mark it. */
export type Here = {
  lesson: Lesson;
  /** The exercise page's exercise name. */
  exercise?: string;
};

/**
 * The frame of the lesson, exercise and missing pages: a bar of icons, the sidebar with the
 * current unit's lessons, and the reading card. Below 900px the sidebar is a drawer over the
 * card; following one of its links, tapping the scrim or pressing Escape closes it.
 */
export function Shell(props: { here?: Here; children: JSX.Element }) {
  const reader = useReader();
  const words = () => reader.words;
  const [open, setOpen] = createSignal(false);
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
  };
  return (
    <>
      <header class="topbar">
        <Show when={props.here}>
          <button
            type="button"
            class="icon-btn narrow"
            aria-expanded={open() ? "true" : "false"}
            aria-controls="sidebar"
            aria-label={open() ? words().closeOutline : words().openOutline}
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon open={open()} />
          </button>
        </Show>
        <a
          class="icon-btn"
          href={courseHref(reader.base)}
          aria-label={words().toCourse}
          title={words().toCourse}
        >
          <UpIcon />
        </a>
        <Show when={!reader.progress}>
          <a
            class="icon-btn"
            href="/"
            aria-label={words().toCatalog}
            title={words().toCatalog}
          >
            <HomeIcon />
          </a>
        </Show>
        <span class="grow" />
        <ThemeButton label={words().theme} />
      </header>
      <div
        class={{ app: true, single: !props.here }}
        data-open={open() ? "" : undefined}
      >
        <Show when={props.here}>
          {(here) => (
            <nav
              id="sidebar"
              class="sidebar"
              onClick={closeOnLink}
              onKeyDown={closeOnEscape}
            >
              <Sidebar here={here()} />
            </nav>
          )}
        </Show>
        <Show when={props.here}>
          <div
            class="scrim narrow"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
        </Show>
        <main class="card">
          <Show when={reader.progress && !reader.progress.connected()}>
            <p class="banner" role="status">
              {words().disconnected}
            </p>
          </Show>
          {props.children}
        </main>
      </div>
    </>
  );
}

function Sidebar(props: { here: Here }) {
  const reader = useReader();
  const unit = createMemo(() =>
    units(reader.course).find((item) =>
      item.lessons.some((entry) => entry.lesson.id === props.here.lesson.id),
    ),
  );
  return (
    <Show when={unit()}>
      {(current) => (
        <>
          <a class="side-unit" href={courseHref(reader.base)}>
            <span class="side-unit-label">
              {unitLabel(current(), reader.words)}
            </span>
            <span class="side-unit-name">{current().name}</span>
          </a>
          <ul class="tree">
            <For each={current().lessons}>
              {(item) => (
                <LessonNode
                  lesson={item.lesson}
                  here={
                    item.lesson.id === props.here.lesson.id
                      ? props.here
                      : undefined
                  }
                />
              )}
            </For>
          </ul>
        </>
      )}
    </Show>
  );
}

/** "Unidad 1" from the unit's own title, or numbered when its title has no label. */
export function unitLabel(item: UnitView, words: Words): string {
  return item.label ?? words.unit(item.n);
}

export function Dot(props: { done: boolean }) {
  return (
    <span class="tree-dot" aria-hidden="true">
      <Show when={props.done}>
        <CheckIcon />
      </Show>
    </span>
  );
}

/** A lesson in the sidebar; the current one opens to its exercises. */
function LessonNode(props: { lesson: Lesson; here?: Here }) {
  const reader = useReader();
  const solved = (name: string) => !!reader.progress?.solved().has(name);
  const done = () => {
    const names = exercises(props.lesson.steps);
    return names.length > 0 && names.every(solved);
  };
  const id = () => props.lesson.id;
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(reader.base, id())}
        data-state={done() ? "done" : undefined}
        data-current={props.here ? "" : undefined}
        aria-current={props.here && !props.here.exercise ? "page" : undefined}
      >
        <Dot done={done()} />
        <span>{props.lesson.title}</span>
      </a>
      <Show when={props.here && tasks(props.lesson).length > 0}>
        <ul class="tree-sub">
          <For each={tasks(props.lesson)}>
            {(task) => (
              <li>
                <a
                  class="tree-node"
                  href={exerciseHref(reader.base, id(), task.exercise.name)}
                  data-state={solved(task.exercise.name) ? "done" : undefined}
                  aria-current={
                    props.here?.exercise === task.exercise.name
                      ? "page"
                      : undefined
                  }
                >
                  <Dot done={solved(task.exercise.name)} />
                  <span>
                    <span class="tree-id">{task.exercise.id}</span>
                    <Ticks text={task.title} />
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </li>
  );
}
