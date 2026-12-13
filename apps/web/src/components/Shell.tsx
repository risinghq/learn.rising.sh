import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  units,
  upNext,
  type LessonRef,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { tally } from "../lib/progress";
import { ArrowIcon, CheckIcon, HomeIcon, MenuIcon, UpIcon } from "./Icons";
import { Meter, ThemeButton, Ticks } from "./Parts";

export type Here = {
  lesson: LessonRef;
  exercise?: string;
};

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
        <div class="stage">
          <main class="card">{props.children}</main>
          <Show when={props.here}>{(here) => <NextUp here={here()} />}</Show>
        </div>
      </div>
    </>
  );
}

function NextUp(props: { here: Here }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const target = createMemo(() => {
    const found = upNext(
      course.outline,
      props.here.lesson.id,
      props.here.exercise,
    );
    if (!found)
      return {
        label: "Back to",
        href: courseHref(slug()),
        title: course.outline.title,
      };
    if ("task" in found)
      return {
        label: "Next up",
        href: exerciseHref(slug(), props.here.lesson.id, found.task.name),
        title: found.task.title,
      };
    return {
      label: "Next up",
      href: lessonHref(slug(), found.lesson.id),
      title: found.lesson.title,
    };
  });
  return (
    <a class="next-up" rel="next" href={target().href}>
      <span class="next-up-label">
        {target().label}
        <ArrowIcon />
      </span>
      <span class="next-up-title">
        <Ticks text={target().title} />
      </span>
    </a>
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
          <Show when={course.progress}>
            {(progress) => (
              <div class="side-progress">
                <Meter
                  percent={tally(course.outline, progress().solved()).percent}
                  layout="stack"
                />
              </div>
            )}
          </Show>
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
