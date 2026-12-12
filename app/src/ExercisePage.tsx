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
import { useParams } from "@solidjs/router";
import {
  after,
  findExercise,
  lesson,
  type Exercise,
  type LessonRef,
  type TaskRef,
} from "./course";
import { Command } from "./Copy";
import { CheckIcon } from "./Icons";
import { Missing, MissingText } from "./Missing";
import { GetRising, Pager, Ticks } from "./Parts";
import { Html } from "./Reading";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import { Shell } from "./Shell";

export function ExercisePage() {
  const reader = useReader();
  const params = useParams<{ lesson: string; exercise: string }>();
  const found = createMemo(() => {
    const item = lesson(reader.course, params.lesson);
    const task = item?.tasks.find((entry) => entry.name === params.exercise);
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
  const reader = useReader();
  const text = createMemo(async () => {
    const item = await reader.lesson(props.lesson.id);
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
 * the state the check leaves, which updates live while `rising read` runs.
 */
function ExerciseView(props: {
  lesson: LessonRef;
  task: TaskRef;
  exercise: Exercise;
}) {
  const reader = useReader();
  const words = () => reader.words;
  const ex = () => props.exercise;
  return (
    <article class="read">
      <h1>
        <Ticks text={props.task.title} />
      </h1>
      <Html class="task" html={ex().task} />
      <h2>{words().terminalTitle}</h2>
      <Command
        lines={[
          `rising pull ${reader.course.slug}/${ex().id}`,
          `cd ${ex().name}`,
          "rising watch",
        ]}
        copy={words().copy}
        copied={words().copied}
      />
      <p class="loop-text">
        {words().watchBefore} <code>rising watch</code> {words().watchMiddle}{" "}
        <code>rising test</code>.
      </p>
      <Status exercise={ex()} />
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

/** What the last check said: live from `rising read`, or from the account once signed in. */
function Status(props: { exercise: Exercise }) {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <Show when={reader.progress}>
      {(progress) => {
        const solved = () => progress().solved().has(props.exercise.name);
        const state = () =>
          !progress().connected() ? "offline" : solved() ? "solved" : "waiting";
        onSettled(() => {
          const timer = setInterval(() => {
            if (document.visibilityState === "visible" && !solved())
              progress().refresh?.();
          }, POLL_MS);
          return () => clearInterval(timer);
        });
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
                  <div class="status-sub">{words().solvedSub}</div>
                </Match>
                <Match when={state() === "waiting"}>
                  <div class="status-title">{words().waitingTitle}</div>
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
function ExercisePager(props: { lesson: LessonRef; name: string }) {
  const reader = useReader();
  const next = createMemo(() => {
    const found = after(reader.course, props.lesson.id, props.name);
    if (!found)
      return { href: courseHref(reader.base), title: reader.course.title };
    if ("task" in found)
      return {
        href: exerciseHref(reader.base, props.lesson.id, found.task.name),
        title: (
          <>
            {found.task.id} <Ticks text={found.task.title} />
          </>
        ),
      };
    return {
      href: lessonHref(reader.base, found.lesson.id),
      title: found.lesson.title,
    };
  });
  return (
    <Pager
      previous={{
        href: lessonHref(reader.base, props.lesson.id),
        title: props.lesson.title,
      }}
      next={next()}
    />
  );
}
