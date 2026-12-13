import {
  For,
  Loading,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import type { RouteProps } from "@solidjs/router";
import {
  after,
  courseHref,
  exerciseHref,
  findExercise,
  lesson,
  lessonHref,
  type Exercise,
  type LessonRef,
  type TaskRef,
} from "../../../course";
import { useCourse, type Progress } from "../../../course-context";
import { Command } from "../../../Copy";
import { CheckIcon } from "../../../Icons";
import { Missing, MissingText } from "../../../Missing";
import { GetRising, Pager, Ticks } from "../../../Parts";
import { Html } from "../../../Reading";
import { Shell } from "../../../Shell";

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
    <Show when={found()} fallback={<Missing />}>
      {(here) => (
        <Shell here={{ lesson: here().lesson, exercise: here().task.name }}>
          <Loading on={`${here().lesson.id}/${here().task.name}`}>
            <ExerciseText lesson={here().lesson} task={here().task} />
          </Loading>
        </Shell>
      )}
    </Show>
  );
}

function ExerciseText(props: { lesson: LessonRef; task: TaskRef }) {
  const course = useCourse();
  const text = createMemo(async () => {
    const item = await course.lesson(props.lesson.id);
    return item && findExercise(item, props.task.name)?.exercise;
  });
  return (
    <Show when={text()} fallback={<MissingText />}>
      {(ex) => (
        <ExerciseView lesson={props.lesson} task={props.task} exercise={ex()} />
      )}
    </Show>
  );
}

/**
 * One exercise: its task, the commands that fetch and check it on the learner's machine, and
 * whether the learner's account holds a solve of it.
 */
function ExerciseView(props: {
  lesson: LessonRef;
  task: TaskRef;
  exercise: Exercise;
}) {
  const course = useCourse();
  const ex = () => props.exercise;
  return (
    <article class="read">
      <h1>
        <Ticks text={props.task.title} />
      </h1>
      <Html class="task" html={ex().task} />
      <h2>In your terminal</h2>
      <Command
        lines={[
          `rising pull ${course.outline.slug}/${ex().name}`,
          `cd ${ex().name}`,
          "rising watch",
        ]}
      />
      <p class="loop-text">
        Open the folder in your editor and solve the task.{" "}
        <code>rising watch</code> checks your code now and every time you save,
        until it passes. To check just once, run <code>rising test</code>.
      </p>
      <Show when={course.progress}>
        {(progress) => <Status exercise={ex()} progress={progress()} />}
      </Show>
      <GetRising />
      <Show when={ex().hints.length > 0}>
        <Hints exercise={ex()} />
      </Show>
      <ExercisePager lesson={props.lesson} name={ex().name} />
    </article>
  );
}

/** How often a waiting exercise page asks the account for a solve made in the terminal. */
const POLL_MS = 10_000;

function Status(props: { exercise: Exercise; progress: Progress }) {
  const solved = () => props.progress.solved().has(props.exercise.name);
  onSettled(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && !solved())
        props.progress.refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  });
  return (
    <div
      class="status"
      data-state={solved() ? "solved" : "waiting"}
      role="status"
    >
      <span class="status-dot">
        <Show when={solved()}>
          <CheckIcon size={22} />
        </Show>
      </span>
      <div>
        <Switch>
          <Match when={solved()}>
            <div class="status-title">Solved</div>
            <div class="status-sub">The check passed on your machine.</div>
          </Match>
          <Match when={!solved()}>
            <div class="status-title">Waiting for your solution</div>
            <div class="status-sub">
              This page updates on its own when the check passes.
            </div>
          </Match>
        </Switch>
      </div>
    </div>
  );
}

/** The exercise's hints, revealed one at a time. */
function Hints(props: { exercise: Exercise }) {
  // Keyed by exercise name so moving to another exercise starts with its hints hidden.
  const [shown, setShown] = createSignal({ name: "", n: 0 });
  const count = () => (shown().name === props.exercise.name ? shown().n : 0);
  const total = () => props.exercise.hints.length;
  return (
    <section class="hints">
      <div class="hints-bar">
        <span>
          {total() === 1
            ? "Stuck? There's one hint."
            : `Stuck? There are ${total()} hints.`}
        </span>
        <Show when={count() < total()}>
          <button
            type="button"
            onClick={() =>
              setShown({ name: props.exercise.name, n: count() + 1 })
            }
          >
            Show hint {count() + 1}
          </button>
        </Show>
      </div>
      <For each={props.exercise.hints.slice(0, count())}>
        {(hint) => (
          <div class="hint">
            <Html html={hint} />
          </div>
        )}
      </For>
    </section>
  );
}

/** Back to the lesson, and on to the next exercise, the next lesson, or the course. */
function ExercisePager(props: { lesson: LessonRef; name: string }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const next = createMemo(() => {
    const found = after(course.outline, props.lesson.id, props.name);
    if (!found)
      return { href: courseHref(slug()), title: course.outline.title };
    if ("task" in found)
      return {
        href: exerciseHref(slug(), props.lesson.id, found.task.name),
        title: <Ticks text={found.task.title} />,
      };
    return {
      href: lessonHref(slug(), found.lesson.id),
      title: found.lesson.title,
    };
  });
  return (
    <Pager
      previous={{
        href: lessonHref(slug(), props.lesson.id),
        title: props.lesson.title,
      }}
      next={next()}
    />
  );
}
