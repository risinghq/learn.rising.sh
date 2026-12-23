import { For, Show, createMemo } from "solid-js";
import { exerciseHref, type LessonRef } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { Mark } from "./Mark";
import { Ticks } from "./Ticks";
import styles from "./Remaining.module.css";

/** The end of a lesson: the exercises the reader passed without solving, each a link back to it. */
export function Remaining(props: { lesson: LessonRef }) {
  const course = useCourse();
  const left = createMemo(() =>
    props.lesson.tasks.filter(
      (task) => !course.progress?.solved().has(task.name),
    ),
  );
  const title = () => {
    if (!course.progress) return "Exercises in this lesson";
    return left().length === 1
      ? "1 exercise left in this lesson"
      : `${left().length} exercises left in this lesson`;
  };
  return (
    <Show when={left().length > 0}>
      <div class={styles.remaining} data-no-notes>
        <h2>{title()}</h2>
        <ul class={styles.list}>
          <For each={left()}>
            {(task) => (
              <li>
                <a
                  class={styles.link}
                  href={exerciseHref(
                    course.outline.slug,
                    props.lesson.id,
                    task.name,
                  )}
                >
                  <Mark state="todo" />
                  <span>
                    <Ticks text={task.title} />
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}
