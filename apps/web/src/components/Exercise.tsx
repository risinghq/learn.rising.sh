import { For, Show, createEffect, createSignal } from "solid-js";
import { courseHref, type Exercise } from "../lib/course";
import { useCourse } from "../lib/course-context";
import type { Progress } from "../lib/progress";
import { Command } from "./Copy";
import { GetStartedLink } from "./GetStarted";
import { CheckIcon, ChevronIcon } from "./Icons";
import { Html } from "./Reading";
import styles from "./Exercise.module.css";

/** Everything a learner needs to solve an exercise: the task, the commands and the hints. */
export function ExerciseBody(props: { exercise: Exercise }) {
  const course = useCourse();
  const id = () => `${course.outline.slug}/${props.exercise.name}`;
  return (
    <>
      <Html html={props.exercise.task} class={styles.task} />
      <Command
        class={styles.command}
        lines={[`rising pull ${id()}`, `rising watch ${id()}`]}
      />
      <p class={styles.note}>
        Run these in your terminal. rising watch checks your work now and after
        every save, until it passes.
        <Show when={!course.progress}>
          {" "}
          <GetStartedLink page={courseHref(course.outline.slug)} />
        </Show>
      </p>
      <Show when={course.progress}>
        {(progress) => (
          <Status name={props.exercise.name} progress={progress()} />
        )}
      </Show>
      <Show when={props.exercise.hints.length > 0}>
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
    </>
  );
}

const POLL_MS = 10_000;

/** A solve arrives from the terminal, so an exercise the learner has open asks again for it. */
function Status(props: { name: string; progress: Progress }) {
  const solved = () => props.progress.solved().has(props.name);
  const [line, setLine] = createSignal<HTMLElement>();
  createEffect(line, (node) => {
    if (!node) return;
    const timer = setInterval(() => {
      const open =
        document.visibilityState === "visible" && node.checkVisibility();
      if (open && !solved()) props.progress.refresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  });
  return (
    <p ref={setLine} class={styles.status} role="status">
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
    </p>
  );
}
