import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";
import { useParams } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import {
  after,
  findTask,
  lesson,
  lessonNumber,
  type Exercise,
  type Lesson,
  type Task,
} from "./course";
import { Command } from "./Copy";
import { CheckIcon } from "./Icons";
import { Missing } from "./Missing";
import { ReadOnlyNote, Ticks } from "./Parts";
import { Html } from "./Reading";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import { Shell } from "./Shell";

export function ExercisePage() {
  const reader = useReader();
  const params = useParams<{ lesson: string; exercise: string }>();
  const found = createMemo(() => {
    const item = lesson(reader.course, params.lesson);
    const task = item && findTask(item, params.exercise);
    return item && task ? { lesson: item, task } : undefined;
  });
  return (
    <Show when={found()} fallback={<Missing />}>
      {(here) => <ExerciseView lesson={here().lesson} task={here().task} />}
    </Show>
  );
}

/**
 * One exercise: its task, then the loop the learner runs in a terminal (pull, edit, test) and
 * the state `rising test` leaves, which updates live while `rising read` runs.
 */
function ExerciseView(props: { lesson: Lesson; task: Task }) {
  const reader = useReader();
  const words = () => reader.words;
  const ex = () => props.task.exercise;
  return (
    <Shell here={{ lesson: props.lesson, exercise: ex().name }}>
      <article class="read">
        <h1>
          <Ticks text={props.task.title} />
        </h1>
        <p class="meta">
          {words().exercise(ex().id)} · <code>{ex().name}</code> · {words().of}{" "}
          <a href={lessonHref(reader.base, props.lesson.id)}>
            {props.lesson.title}
          </a>
        </p>
        <Html class="task" html={ex().task} />
        <div class="loop">
          <Step n={1} title={words().pullTitle}>
            <Command
              lines={[
                `rising pull ${reader.course.slug}/${ex().id}`,
                `cd ${ex().name}`,
              ]}
              copy={words().copy}
              copied={words().copied}
            />
          </Step>
          <Step n={2} title={words().editTitle}>
            <p class="step-text">
              {words().editBefore} <code>{ex().name}</code> {words().editAfter}
            </p>
          </Step>
          <Step n={3} title={words().testTitle}>
            <Command
              lines={["rising test"]}
              copy={words().copy}
              copied={words().copied}
            />
            <p class="step-note">
              {words().watchBefore} <code>rising watch</code>{" "}
              {words().watchAfter}
            </p>
          </Step>
          <Status exercise={ex()} />
        </div>
        <Show when={ex().hints.length > 0}>
          <Hints exercise={ex()} />
        </Show>
        <Pager lesson={props.lesson} name={ex().name} />
      </article>
    </Shell>
  );
}

function Step(props: { n: number; title: string; children: JSX.Element }) {
  return (
    <section class="step">
      <h3 class="step-head">
        <span class="step-num">{props.n}</span>
        {props.title}
      </h3>
      {props.children}
    </section>
  );
}

/** What `rising test` last said, live from `rising read`; the public copy says how to get it. */
function Status(props: { exercise: Exercise }) {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <Show
      when={reader.progress}
      fallback={
        <p class="status-public">
          <ReadOnlyNote />
        </p>
      }
    >
      {(progress) => {
        const solved = () => progress().solved().has(props.exercise.name);
        const state = () =>
          !progress().connected() ? "offline" : solved() ? "solved" : "waiting";
        return (
          <div class="status" data-state={state()} role="status">
            <span class="status-dot">
              <Show when={state() === "solved"}>
                <CheckIcon size={22} />
              </Show>
            </span>
            <div>
              <Switch>
                <Match when={state() === "offline"}>
                  <div class="status-title">{words().offlineTitle}</div>
                  <div class="status-sub">{words().offlineSub(solved())}</div>
                </Match>
                <Match when={state() === "solved"}>
                  <div class="status-title">{words().solved}</div>
                  <div class="status-sub">
                    <code>rising test</code> {words().solvedSub}
                  </div>
                </Match>
                <Match when={state() === "waiting"}>
                  <div class="status-title">
                    {words().waitingTitle} <code>rising test</code>
                  </div>
                  <div class="status-sub">{words().waitingSub}</div>
                </Match>
              </Switch>
            </div>
          </div>
        );
      }}
    </Show>
  );
}

/** The exercise's hints, revealed one at a time. */
function Hints(props: { exercise: Exercise }) {
  const reader = useReader();
  const words = () => reader.words;
  // Keyed by exercise name so moving to another exercise starts with its hints hidden.
  const [shown, setShown] = createSignal({ name: "", n: 0 });
  const count = () => (shown().name === props.exercise.name ? shown().n : 0);
  const revealed = () => props.exercise.hints.slice(0, count());
  return (
    <section class="hints">
      <div class="hints-bar">
        <span>{words().hintsLead(props.exercise.hints.length)}</span>
        <Show when={count() < props.exercise.hints.length}>
          <button
            type="button"
            onClick={() =>
              setShown({ name: props.exercise.name, n: count() + 1 })
            }
          >
            {words().showHint(count() + 1)}
          </button>
        </Show>
      </div>
      <For each={revealed()}>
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
function Pager(props: { lesson: Lesson; name: string }) {
  const reader = useReader();
  const words = () => reader.words;
  const next = createMemo(() => after(reader.course, props.lesson, props.name));
  const nextTask = () => {
    const found = next();
    return found && "task" in found ? found.task : undefined;
  };
  const nextLessonItem = () => {
    const found = next();
    return found && "lesson" in found ? found.lesson : undefined;
  };
  return (
    <nav class="pager">
      <a
        class="btn btn-secondary"
        href={lessonHref(reader.base, props.lesson.id)}
      >
        ← {words().lesson(lessonNumber(reader.course, props.lesson.id))}
      </a>
      <Switch
        fallback={
          <a class="btn btn-primary" href={courseHref(reader.base)}>
            {words().nextTo} {words().courseHome} →
          </a>
        }
      >
        <Match when={nextTask()}>
          {(task) => (
            <a
              class="btn btn-primary"
              rel="next"
              href={exerciseHref(
                reader.base,
                props.lesson.id,
                task().exercise.name,
              )}
            >
              {words().nextTo} {task().exercise.id}{" "}
              <Ticks text={task().title} /> →
            </a>
          )}
        </Match>
        <Match when={nextLessonItem()}>
          {(item) => (
            <a
              class="btn btn-primary"
              rel="next"
              href={lessonHref(reader.base, item().id)}
            >
              {words().nextTo} {item().title} →
            </a>
          )}
        </Match>
      </Switch>
    </nav>
  );
}
