import { Show, createMemo } from "solid-js";
import { courseHref, lessonHref, type LessonRef } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { ArrowIcon } from "./Icons";
import { Ticks } from "./Ticks";
import styles from "./Pager.module.css";

/** The lessons before and after this one. A lesson holds its exercises, so they are no stops. */
export function Pager(props: { lesson: LessonRef }) {
  const course = useCourse();
  const at = createMemo(() =>
    course.outline.lessons.findIndex((item) => item.id === props.lesson.id),
  );
  const before = () => course.outline.lessons[at() - 1];
  const ahead = createMemo(() => {
    const { slug, title, lessons } = course.outline;
    const after = lessons[at() + 1];
    return after
      ? {
          label: "Next lesson",
          href: lessonHref(slug, after.id),
          title: after.title,
        }
      : { label: "Back to the course", href: courseHref(slug), title };
  });
  return (
    <nav class={styles.pager} aria-label="Pages">
      <Show when={before()} fallback={<span />}>
        {(item) => (
          <a
            class={styles.pagerLink}
            rel="prev"
            href={lessonHref(course.outline.slug, item().id)}
          >
            <span class={styles.pagerLabel}>
              <ArrowIcon back />
              Previous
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
