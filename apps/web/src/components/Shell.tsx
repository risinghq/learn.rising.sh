import { useLocation } from "@solidjs/router";
import {
  For,
  Show,
  children,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { samePlace, type Place } from "../lib/saved";
import { useShelf } from "../lib/shelf";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  previous,
  units,
  type Visit,
  upNext,
  type LessonRef,
  type TaskRef,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { finished, tally } from "../lib/progress";
import { useSeen, type Addition } from "../lib/seen";
import { ArrowIcon, BookmarkIcon, ChevronIcon, CloseIcon } from "./Icons";
import { Mark, type MarkState } from "./Mark";
import { NotesDrawer } from "./NotesDrawer";
import { SiteHeader } from "./SiteHeader";
import { Ticks } from "./Ticks";
import { Track } from "./Track";
import styles from "./Shell.module.css";

export type Here = {
  lesson: LessonRef;
  exercise?: string;
};

/** A page of a course: the unit's lessons, the page on its sheet, and an optional right rail. */
export function Shell(props: {
  here: Here;
  rail?: JSX.Element;
  children: JSX.Element;
}) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline.slug);
  const seen = useSeen(
    () => course.outline,
    () => props.here.lesson.id,
  );
  const rail = children(() => props.rail);
  const place = (): Place => ({
    lesson: props.here.lesson.id,
    exercise: props.here.exercise,
  });
  const marked = () =>
    shelf.bookmarks().some((item) => samePlace(item, place()));
  const [notesOpen, setNotesOpen] = createSignal(false);
  const close = (event: KeyboardEvent) => {
    if (event.key === "Escape") setNotesOpen(false);
  };
  onSettled(() => {
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  });
  return (
    <div class={styles.desk}>
      <div class={styles.top}>
        <SiteHeader
          wide
          mark={{
            on: marked(),
            open: notesOpen(),
            toggle: () => setNotesOpen(!notesOpen()),
          }}
        />
      </div>
      <NotesDrawer
        open={notesOpen()}
        onClose={() => setNotesOpen(false)}
        notes={shelf
          .notes()
          .filter((note) => note.lesson === props.here.lesson.id)}
        bookmark={{
          on: marked(),
          page: props.here.exercise ? "exercise" : "lesson",
          toggle: () => shelf.toggleBookmark(place()),
        }}
      />
      <div class={["page wide", styles.reading]}>
        <Contents
          here={props.here}
          bookmarks={shelf.bookmarks()}
          added={seen.additions()}
        />
        <main class={styles.main}>
          <div class={styles.sheet}>
            <Show when={seen.additions().length > 0}>
              <Notice added={seen.additions()} onDismiss={seen.dismiss} />
            </Show>
            {props.children}
          </div>
          <Pager here={props.here} />
        </main>
        <div class={styles.rail}>{rail()}</div>
      </div>
    </div>
  );
}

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

function Contents(props: {
  here: Here;
  bookmarks: Place[];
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
    () => [list(), props.here.lesson.id] as const,
    ([node]) => {
      if (!node) return;
      const slug = course.outline.slug;
      if (kept?.slug === slug && kept.unit === unit().n) {
        node.scrollTop = kept.top;
      }
      const current = node.querySelector<HTMLElement>("[aria-current=page]");
      if (current) bringIntoView(node, current, kept?.slug === slug);
      kept = { slug, unit: unit().n, top: node.scrollTop };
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

const NOTICE_LIMIT = 3;

function Notice(props: { added: Addition[]; onDismiss: () => void }) {
  const course = useCourse();
  const shown = () => props.added.slice(0, NOTICE_LIMIT);
  const href = (item: Addition) =>
    item.task
      ? exerciseHref(course.outline.slug, item.lesson.id, item.task.name)
      : lessonHref(course.outline.slug, item.lesson.id);
  return (
    <aside class={styles.notice} aria-label="New in this course">
      <p>
        New since your last visit:{" "}
        <For each={shown()}>
          {(item, i) => (
            <>
              {i() > 0 && ", "}
              <a href={href(item)}>
                <Ticks text={item.task?.title ?? item.lesson.title} />
              </a>
            </>
          )}
        </For>
        <Show when={props.added.length > NOTICE_LIMIT}>
          {" "}
          and {props.added.length - NOTICE_LIMIT} more
        </Show>
        .
      </p>
      <button
        type="button"
        class={styles.dismiss}
        aria-label="Dismiss"
        onClick={() => props.onDismiss()}
      >
        <CloseIcon />
      </button>
    </aside>
  );
}

type Stop = { label: string; href: string; title: string };

function stop(
  slug: string,
  found: Visit,
  label: (kind: "exercise" | "lesson") => string,
): Stop {
  if ("task" in found)
    return {
      label: label("exercise"),
      href: exerciseHref(slug, found.lessonId, found.task.name),
      title: found.task.title,
    };
  return {
    label: label("lesson"),
    href: lessonHref(slug, found.lesson.id),
    title: found.lesson.title,
  };
}

function Pager(props: { here: Here }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const back = createMemo(() => {
    const found = previous(
      course.outline,
      props.here.lesson.id,
      props.here.exercise,
    );
    return found && stop(slug(), found, () => "Previous");
  });
  const ahead = createMemo((): Stop => {
    const found = upNext(
      course.outline,
      props.here.lesson.id,
      props.here.exercise,
    );
    if (!found)
      return {
        label: "Back to the course",
        href: courseHref(slug()),
        title: course.outline.title,
      };
    return stop(slug(), found, (kind) => `Next ${kind}`);
  });
  return (
    <nav class={styles.pager} aria-label="Pages">
      <Show when={back()} fallback={<span />}>
        {(item) => (
          <a class={styles.pagerLink} rel="prev" href={item().href}>
            <span class={styles.pagerLabel}>
              <ArrowIcon back />
              {item().label}
            </span>
            <span class={styles.pagerTitle}>
              <Ticks text={item().title} />
            </span>
          </a>
        )}
      </Show>
      <a
        class={[styles.pagerLink, styles.forward]}
        rel="next"
        href={ahead().href}
      >
        <span class={styles.pagerLabel}>
          {ahead().label}
          <ArrowIcon />
        </span>
        <span class={styles.pagerTitle}>
          <Ticks text={ahead().title} />
        </span>
      </a>
    </nav>
  );
}
