import { For, Show, createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  previous,
  upNext,
  type LessonRef,
  type TaskRef,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { nextUnsolved, tally } from "../lib/progress";
import { ArrowIcon, ChevronIcon } from "./Icons";
import { Mark, type MarkState } from "./Mark";
import { SiteHeader } from "./SiteHeader";
import { Ticks } from "./Ticks";
import styles from "./Shell.module.css";

export type Here = {
  lesson: LessonRef;
  exercise?: string;
};

export function Shell(props: { here: Here; children: JSX.Element }) {
  return (
    <>
      <SiteHeader wide />
      <div class={["page wide", styles.reading]}>
        <Contents here={props.here} />
        <main class={styles.main}>
          {props.children}
          <Pager here={props.here} />
        </main>
      </div>
    </>
  );
}

function Contents(props: { here: Here }) {
  const course = useCourse();
  const [open, setOpen] = createSignal(false);
  const count = createMemo(() =>
    course.progress
      ? tally(course.outline, course.progress.solved())
      : undefined,
  );
  const next = createMemo(() =>
    course.progress
      ? nextUnsolved(course.outline, course.progress.solved())?.task.name
      : undefined,
  );
  return (
    <aside class={styles.contents} data-open={open() ? "" : undefined}>
      <button
        type="button"
        class={styles.toggle}
        aria-expanded={open() ? "true" : "false"}
        aria-controls="contents-list"
        onClick={() => setOpen((value) => !value)}
      >
        Lessons
        <ChevronIcon />
      </button>
      <div id="contents-list" class={styles.body}>
        <a class={styles.course} href={courseHref(course.outline.slug)}>
          <span class={styles.title}>{course.outline.title}</span>
          <Show when={count()}>
            {(value) => (
              <>
                <div class="track">
                  <span style={{ width: `${value().percent}%` }} />
                </div>
                <span class={styles.count}>
                  {value().done} of {value().total} exercises
                </span>
              </>
            )}
          </Show>
        </a>
        <ol class={styles.lessons}>
          <For each={course.outline.lessons}>
            {(item, i) => (
              <ContentsLesson
                lesson={item}
                n={i() + 1}
                here={item.id === props.here.lesson.id ? props.here : undefined}
                next={next()}
              />
            )}
          </For>
        </ol>
      </div>
    </aside>
  );
}

function ContentsLesson(props: {
  lesson: LessonRef;
  n: number;
  here?: Here;
  next?: string;
}) {
  const course = useCourse();
  const state = (task: TaskRef): MarkState => {
    if (course.progress?.solved().has(task.name)) return "done";
    return task.name === props.next ? "next" : "todo";
  };
  return (
    <li>
      <a
        class={[styles.lesson, { [styles.open]: !!props.here }]}
        href={lessonHref(course.outline.slug, props.lesson.id)}
        aria-current={props.here && !props.here.exercise ? "page" : undefined}
      >
        <span class={styles.n}>{props.n}</span>
        {props.lesson.title}
      </a>
      <Show when={props.here && props.lesson.tasks.length > 0}>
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
                  <Mark state={state(task)} class={styles.exerciseMark} />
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

type Stop = { label: string; href: string; title: string };

function stop(
  slug: string,
  lessonId: string,
  found: { task: TaskRef } | { lesson: LessonRef },
  label: (kind: "exercise" | "lesson") => string,
): Stop {
  if ("task" in found)
    return {
      label: label("exercise"),
      href: exerciseHref(slug, lessonId, found.task.name),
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
    return found && stop(slug(), props.here.lesson.id, found, () => "Previous");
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
    return stop(slug(), props.here.lesson.id, found, (kind) => `Next ${kind}`);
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
