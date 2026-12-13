import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  units,
  type LessonRef,
} from "./course";
import { useCourse } from "./course-context";
import { CheckIcon, HomeIcon, MenuIcon, UpIcon } from "./Icons";
import { ThemeButton, Ticks } from "./Parts";

/** Where the learner is inside the course, so the sidebar can mark it. */
export type Here = {
  lesson: LessonRef;
  exercise?: string;
};

/**
 * The frame of the lesson, exercise and missing pages: a bar of icons, the sidebar with the
 * current unit's lessons, and the reading card. Below 900px the sidebar is a drawer over the
 * card; following one of its links, tapping the scrim or pressing Escape closes it.
 */
export function Shell(props: { here?: Here; children: JSX.Element }) {
  const course = useCourse();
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
            aria-label={open() ? "Close the contents" : "Open the contents"}
            onClick={() => setOpen((value) => !value)}
          >
            <MenuIcon open={open()} />
          </button>
        </Show>
        <a
          class="icon-btn"
          href={courseHref(course.outline.slug)}
          aria-label="Back to the course"
          title="Back to the course"
        >
          <UpIcon />
        </a>
        <a
          class="icon-btn"
          href="/"
          aria-label="All courses"
          title="All courses"
        >
          <HomeIcon />
        </a>
        <span class="grow" />
        <ThemeButton />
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
        <main class="card">{props.children}</main>
      </div>
    </>
  );
}

function Sidebar(props: { here: Here }) {
  const course = useCourse();
  const unit = createMemo(() =>
    units(course.outline).find((item) =>
      item.lessons.some((entry) => entry.id === props.here.lesson.id),
    ),
  );
  return (
    <Show when={unit()}>
      {(current) => (
        <>
          <a class="side-unit" href={courseHref(course.outline.slug)}>
            <span class="side-unit-label">Unit {current().n}</span>
            <span class="side-unit-name">{current().title}</span>
          </a>
          <ul class="tree">
            <For each={current().lessons}>
              {(item) => (
                <LessonNode
                  lesson={item}
                  here={
                    item.id === props.here.lesson.id ? props.here : undefined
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
function LessonNode(props: { lesson: LessonRef; here?: Here }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const solved = (name: string) => !!course.progress?.solved().has(name);
  const done = () =>
    props.lesson.tasks.length > 0 &&
    props.lesson.tasks.every((task) => solved(task.name));
  const id = () => props.lesson.id;
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(slug(), id())}
        data-state={done() ? "done" : undefined}
        data-current={props.here ? "" : undefined}
        aria-current={props.here && !props.here.exercise ? "page" : undefined}
      >
        <Dot done={done()} />
        <span>{props.lesson.title}</span>
      </a>
      <Show when={props.here && props.lesson.tasks.length > 0}>
        <ul class="tree-sub">
          <For each={props.lesson.tasks}>
            {(task) => (
              <li>
                <a
                  class="tree-node"
                  href={exerciseHref(slug(), id(), task.name)}
                  data-state={solved(task.name) ? "done" : undefined}
                  aria-current={
                    props.here?.exercise === task.name ? "page" : undefined
                  }
                >
                  <Dot done={solved(task.name)} />
                  <span>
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
