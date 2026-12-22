import { home } from "@learn/course/home";
import { For, Loading, Show, createMemo, onSettled } from "solid-js";
import { useNavigate, type RouteProps } from "@solidjs/router";
import { isServer } from "@solidjs/web";
import {
  courseHref,
  exerciseHref,
  findExercise,
  lesson,
  type Exercise,
  type LessonRef,
  type TaskRef,
} from "../../../lib/course";
import { useCourse } from "../../../lib/course-context";
import type { Progress } from "../../../lib/progress";
import { Command } from "../../../components/Copy";
import { GetStartedLink } from "../../../components/GetStarted";
import { CheckIcon, ChevronIcon } from "../../../components/Icons";
import { Missing, MissingText } from "../../../components/Missing";
import { PageHead } from "../../../components/PageHead";
import { Article, Html } from "../../../components/Reading";
import { Shell } from "../../../components/Shell";
import { Ticks } from "../../../components/Ticks";
import styles from "./[exercise].module.css";

export default function ExerciseRoute(
  props: RouteProps<"/:course/:lesson/:exercise">,
) {
  const course = useCourse();
  const found = createMemo(() => {
    const item = lesson(course.outline, props.params.lesson!);
    const task = item?.tasks.find(
      (entry) => entry.name === props.params.exercise,
    );
    return item && task ? { lesson: item, task } : undefined;
  });
  return (
    <Show
      when={found()}
      fallback={
        <Elsewhere
          lesson={props.params.lesson!}
          exercise={props.params.exercise!}
        />
      }
    >
      {(here) => (
        <>
          <PageHead
            trail={[
              here().task.title,
              here().lesson.title,
              course.outline.title,
            ]}
            path={exerciseHref(
              course.outline.slug,
              here().lesson.id,
              here().task.name,
            )}
          />
          <Shell here={{ lesson: here().lesson, exercise: here().task.name }}>
            <Loading on={`${here().lesson.id}/${here().task.name}`}>
              <ExerciseText lesson={here().lesson} task={here().task} />
            </Loading>
          </Shell>
        </>
      )}
    </Show>
  );
}

/** The old address of an exercise that moved to another lesson. */
function Elsewhere(props: { lesson: string; exercise: string }) {
  const course = useCourse();
  const moved = createMemo(() => {
    const id = home(course.outline, props);
    return id === props.lesson
      ? undefined
      : exerciseHref(course.outline.slug, id, props.exercise);
  });
  return (
    <Show when={moved()} fallback={<Missing />}>
      {(to) => <Redirect to={to()} />}
    </Show>
  );
}

function Redirect(props: { to: string }) {
  const navigate = useNavigate();
  const go = () => navigate(props.to, { replace: true });
  if (isServer) go();
  else onSettled(go);
  return null;
}

function ExerciseText(props: { lesson: LessonRef; task: TaskRef }) {
  const course = useCourse();
  const text = createMemo(async () => {
    const name = props.task.name;
    const item = await course.lesson(props.lesson.id);
    return item && findExercise(item, name)?.exercise;
  });
  const back = () => ({
    href: courseHref(course.outline.slug),
    label: `Back to ${course.outline.title}`,
  });
  return (
    <Show when={text()} fallback={<MissingText back={back()} />}>
      {(ex) => <ExerciseView task={props.task} exercise={ex()} />}
    </Show>
  );
}

function ExerciseView(props: { task: TaskRef; exercise: Exercise }) {
  const course = useCourse();
  const id = () => `${course.outline.slug}/${props.exercise.name}`;
  return (
    <Article>
      <h1>
        <Ticks text={props.task.title} />
      </h1>
      <div class={styles.meta}>
        <code>{id()}</code>
        <Show when={course.progress}>
          {(progress) => (
            <Status name={props.exercise.name} progress={progress()} />
          )}
        </Show>
      </div>
      <Html html={props.exercise.task} />
      <h2>In your terminal</h2>
      <Command lines={[`rising pull ${id()}`, `rising watch ${id()}`]} />
      <p class={styles.note}>
        rising watch checks your work now and after every save, until it passes.
        <Show when={!course.progress}>
          {" "}
          <GetStartedLink page={courseHref(course.outline.slug)} />
        </Show>
      </p>
      <Show when={props.exercise.hints.length > 0}>
        <h2>Hints</h2>
        <div class={styles.hints}>
          <For each={props.exercise.hints}>
            {(hint, i) => (
              <details class={styles.hint}>
                <summary>
                  Hint {i() + 1}
                  <ChevronIcon />
                </summary>
                <Html html={hint} class={styles.hintText} />
              </details>
            )}
          </For>
        </div>
      </Show>
    </Article>
  );
}

const POLL_MS = 10_000;

/** A solve arrives from the terminal, so the page asks again while it waits for one. */
function Status(props: { name: string; progress: Progress }) {
  const solved = () => props.progress.solved().has(props.name);
  onSettled(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && !solved())
        props.progress.refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  });
  return (
    <span class={styles.status} role="status">
      <Show
        when={solved()}
        fallback={
          <>
            <span class="pill idle">Not solved yet</span>
            <span class={styles.statusNote}>
              This page updates when the check passes.
            </span>
          </>
        }
      >
        <span class="pill passed">
          <CheckIcon size={12} />
          Solved
        </span>
      </Show>
    </span>
  );
}
