import { useLocation } from "@solidjs/router";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  units,
  type Here,
  type LessonRef,
  type TaskRef,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { finished, tally } from "../lib/progress";
import type { Bookmark } from "../lib/saved";
import type { Addition } from "../lib/seen";
import { ArrowIcon, BookmarkIcon, ChevronIcon } from "./Icons";
import { Mark, type MarkState } from "./Mark";
import { Ticks } from "./Ticks";
import { Track } from "./Track";
import styles from "./Contents.module.css";

/** Each lesson route mounts its own Shell, so the list's scroll position lives here. */
let kept: { slug: string; unit: number; top: number } | undefined;

const EDGE = 24;

/** Scrolls the list the least that shows the row; a first visit centres it. */
function bringIntoView(box: HTMLElement, row: HTMLElement, revisit: boolean) {
  const outer = box.getBoundingClientRect();
  const inner = row.getBoundingClientRect();
  if (!revisit) {
    box.scrollTop +=
      inner.top - outer.top - (box.clientHeight - row.offsetHeight) / 2;
    return;
  }
  if (inner.top < outer.top + EDGE) {
    box.scrollTop += inner.top - outer.top - EDGE;
  } else if (inner.bottom > outer.bottom - EDGE) {
    box.scrollTop += inner.bottom - outer.bottom + EDGE;
  }
}

export function Contents(props: {
  here: Here;
  bookmarks: Bookmark[];
  added: Addition[];
}) {
  const course = useCourse();
  const location = useLocation();
  const [open, setOpen] = createSignal(false);
  const all = createMemo(() => units(course.outline));
  const unit = createMemo(
    () =>
      all().find((item) =>
        item.lessons.some((entry) => entry.id === props.here.lesson.id),
      ) ?? all()[0]!,
  );
  const count = createMemo(() =>
    course.progress
      ? tally(course.outline, course.progress.solved())
      : undefined,
  );
  const [list, setList] = createSignal<HTMLElement>();
  createEffect(
    () => ({
      node: list(),
      slug: course.outline.slug,
      n: unit().n,
      lesson: props.here.lesson.id,
    }),
    ({ node, slug, n }) => {
      if (!node) return;
      if (kept?.slug === slug && kept.unit === n) {
        node.scrollTop = kept.top;
      }
      const current = node.querySelector<HTMLElement>("[aria-current=page]");
      if (current) bringIntoView(node, current, kept?.slug === slug);
      kept = { slug, unit: n, top: node.scrollTop };
    },
  );
  const hereIn = (item: LessonRef) =>
    item.id === props.here.lesson.id ? props.here : undefined;
  const signInHref = () =>
    `/signin?return=${encodeURIComponent(location.pathname)}`;
  return (
    <aside class={styles.contents} data-open={open() ? "" : undefined}>
      <button
        type="button"
        class={styles.toggle}
        aria-expanded={open() ? "true" : "false"}
        aria-controls="contents-list"
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          <Show when={all().length > 1}>Unit {unit().n}: </Show>
          {unit().title}
        </span>
        <ChevronIcon />
      </button>
      <div id="contents-list" class={styles.body}>
        <a class={styles.back} href={courseHref(course.outline.slug)}>
          <ArrowIcon back />
          {course.outline.title}
        </a>
        <div class={styles.unit}>
          <Show when={all().length > 1}>
            <span class={styles.unitN}>
              Unit {unit().n} of {all().length}
            </span>
          </Show>
          <span class={styles.unitTitle}>{unit().title}</span>
        </div>
        <ol
          class={styles.lessons}
          ref={setList}
          onScroll={(event) => {
            if (kept) kept.top = event.currentTarget.scrollTop;
          }}
        >
          <For each={unit().lessons}>
            {(item) => (
              <ContentsLesson
                lesson={item}
                here={hereIn(item)}
                marked={props.bookmarks.some((mark) => mark.lesson === item.id)}
                added={props.added.some(
                  (entry) => entry.lesson.id === item.id && !entry.task,
                )}
              />
            )}
          </For>
        </ol>
        <Show
          when={count()}
          fallback={
            <div class={styles.progress}>
              <a class={styles.signIn} href={signInHref()}>
                Sign in to track your progress
              </a>
            </div>
          }
        >
          {(value) => (
            <div class={styles.progress}>
              <span class={styles.count}>{value().percent}% complete</span>
              <Track percent={value().percent} />
            </div>
          )}
        </Show>
      </div>
    </aside>
  );
}

function ContentsLesson(props: {
  lesson: LessonRef;
  here?: Here;
  marked: boolean;
  added: boolean;
}) {
  const course = useCourse();
  const done = () =>
    !!course.progress && finished(props.lesson, course.progress.solved());
  const state = (): MarkState => (done() ? "done" : "todo");
  const current = () => !!props.here && !props.here.exercise;
  const taskState = (task: TaskRef): MarkState =>
    course.progress?.solved().has(task.name) ? "done" : "todo";
  return (
    <li>
      <a
        class={styles.lesson}
        href={lessonHref(course.outline.slug, props.lesson.id)}
        aria-current={current() ? "page" : undefined}
      >
        <Mark state={state()} current={current()} class={styles.lessonMark} />
        <span class={styles.lessonTitle}>{props.lesson.title}</span>
        <Show when={props.added}>
          <span class="pill next">New</span>
        </Show>
        <Show when={props.marked}>
          <span class={styles.marked} title="Bookmarked">
            <BookmarkIcon size={14} />
            <span class="visually-hidden">bookmarked</span>
          </span>
        </Show>
      </a>
      <Show when={props.lesson.tasks.length > 0}>
        <ul class={styles.exercises}>
          <For each={props.lesson.tasks}>
            {(task) => (
              <li>
                <a
                  class={styles.exercise}
                  href={exerciseHref(
                    course.outline.slug,
                    props.lesson.id,
                    task.name,
                  )}
                  aria-current={
                    props.here?.exercise === task.name ? "page" : undefined
                  }
                >
                  <Mark
                    state={taskState(task)}
                    current={props.here?.exercise === task.name}
                    class={styles.exerciseMark}
                  />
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
