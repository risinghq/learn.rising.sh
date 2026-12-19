import { useLocation } from "@solidjs/router";
import { Show } from "solid-js";
import { readKey } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { CheckIcon } from "./Icons";
import styles from "./Complete.module.css";

/** The end of a lesson without exercises: the learner says they finished reading it. */
export function Complete(props: { lessonId: string }) {
  const course = useCourse();
  const location = useLocation();
  const done = () =>
    course.progress?.solved().has(readKey(props.lessonId)) ?? false;
  const toggle = () => void course.progress?.read(props.lessonId, !done());
  return (
    <div class={styles.complete}>
      <Show
        when={course.progress}
        fallback={
          <p>
            <a href={`/signin?return=${encodeURIComponent(location.pathname)}`}>
              Sign in
            </a>{" "}
            to keep track of the lessons you finish.
          </p>
        }
      >
        <button
          type="button"
          class={["button", { primary: !done() }]}
          aria-pressed={done() ? "true" : "false"}
          onClick={toggle}
        >
          <Show when={done()}>
            <CheckIcon size={16} />
          </Show>
          {done() ? "Completed" : "Mark complete"}
        </button>
        <Show when={done()}>
          <span class={styles.hint}>Select it again to undo.</span>
        </Show>
      </Show>
    </div>
  );
}
