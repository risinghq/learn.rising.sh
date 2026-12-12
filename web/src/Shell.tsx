import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  exercises,
  lessonPage,
  units,
  type Lesson,
  type UnitView,
} from "./course";
import { CheckIcon, MenuIcon, UpIcon } from "./Icons";
import { ThemeButton, Ticks } from "./Parts";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import type { Words } from "./words";

/** Where the reader is inside the course, so the sidebar can mark it. */
export type Here = {
  lesson: Lesson;
  /** The section the lesson page has scrolled to. */
  section?: string;
  /** The exercise page's exercise name. */
  exercise?: string;
};

/**
 * The frame of the lesson, exercise and missing pages: the top bar, the sidebar with the
 * current unit's tree, and the reading card. Below 900px the sidebar is a drawer that takes the
 * card's place; following one of its links or pressing Escape closes it.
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
          class="icon-btn quiet"
          href={courseHref(reader.base)}
          aria-label={words().toCourse}
          title={words().toCourse}
        >
          <UpIcon />
        </a>
        <a class="brand" href={reader.progress ? courseHref(reader.base) : "/"}>
          rising
        </a>
        <span class="grow" />
        <Show when={!reader.progress}>
          <span class="ro-label wide">{words().readOnlyLine}</span>
        </Show>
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
  const all = createMemo(() => units(reader.course));
  const at = createMemo(() =>
    all().findIndex((unit) =>
      unit.lessons.some((item) => item.lesson.id === props.here.lesson.id),
    ),
  );
  const unit = () => all()[at()];
  const nextUnit = () => all()[at() + 1];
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
                <Show
                  when={item.lesson.id === props.here.lesson.id}
                  fallback={<LessonNode lesson={item.lesson} n={item.n} />}
                >
                  <OpenLesson here={props.here} n={item.n} />
                </Show>
              )}
            </For>
          </ul>
          <Show when={nextUnit()?.lessons[0]}>
            {(first) => (
              <a
                class="side-next"
                href={lessonHref(reader.base, first().lesson.id)}
              >
                <span>
                  {unitLabel(nextUnit()!, reader.words)} · {nextUnit()!.name}
                </span>
                <span aria-hidden="true">→</span>
              </a>
            )}
          </Show>
        </>
      )}
    </Show>
  );
}

/** "Unidad 1" from the unit's own title, or numbered when its title has no label. */
export function unitLabel(item: UnitView, words: Words): string {
  return item.label ?? words.unit(item.n);
}

function useSolved() {
  const reader = useReader();
  return (name: string) => !!reader.progress?.solved().has(name);
}

function allSolved(lesson: Lesson, solved: (name: string) => boolean) {
  const names = exercises(lesson.steps);
  return names.length > 0 && names.every(solved);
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

function LessonNode(props: { lesson: Lesson; n: number }) {
  const reader = useReader();
  const solved = useSolved();
  const done = () => allSolved(props.lesson, solved);
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(reader.base, props.lesson.id)}
        data-state={done() ? "done" : undefined}
      >
        <Dot done={done()} />
        <span class="tree-n">{props.n}</span>
        <span>{props.lesson.title}</span>
      </a>
    </li>
  );
}

/** The current lesson, opened to its sections and exercises. */
function OpenLesson(props: { here: Here; n: number }) {
  const reader = useReader();
  const solved = useSolved();
  const page = createMemo(() => lessonPage(props.here.lesson));
  const done = () => allSolved(props.here.lesson, solved);
  const id = () => props.here.lesson.id;
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(reader.base, id())}
        data-state={done() ? "done" : "open"}
        data-current=""
        aria-current={
          !props.here.exercise && !props.here.section ? "page" : undefined
        }
      >
        <Dot done={done()} />
        <span class="tree-n">{props.n}</span>
        <span>{props.here.lesson.title}</span>
      </a>
      <ul class="tree-sub">
        <For each={page().sections}>
          {(section) => (
            <li>
              <a
                class="tree-node"
                href={lessonHref(reader.base, id(), section.id)}
                aria-current={
                  props.here.section === section.id ? "location" : undefined
                }
              >
                <Dot done={false} />
                <span>
                  <Ticks text={section.title} />
                </span>
              </a>
            </li>
          )}
        </For>
        <For each={page().tasks}>
          {(task) => (
            <li>
              <a
                class="tree-node"
                href={exerciseHref(reader.base, id(), task.exercise.name)}
                data-state={solved(task.exercise.name) ? "done" : undefined}
                aria-current={
                  props.here.exercise === task.exercise.name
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
    </li>
  );
}
