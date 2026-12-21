import { For, Show } from "solid-js";
import { exerciseHref, lessonHref } from "../lib/course";
import { useCourse } from "../lib/course-context";
import type { Addition } from "../lib/seen";
import { CloseIcon } from "./Icons";
import { Ticks } from "./Ticks";
import styles from "./Notice.module.css";

const NOTICE_LIMIT = 3;

export function Notice(props: { added: Addition[]; onDismiss: () => void }) {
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
