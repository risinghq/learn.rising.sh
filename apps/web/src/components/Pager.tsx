import { Show, createMemo } from "solid-js";
import {
  courseHref,
  exerciseHref,
  lessonHref,
  previous,
  upNext,
  type Here,
  type Visit,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { ArrowIcon } from "./Icons";
import { Ticks } from "./Ticks";
import styles from "./Pager.module.css";

type Stop = { label: string; href: string; title: string };

function stop(
  slug: string,
  found: Visit,
  label: (kind: "exercise" | "lesson") => string,
): Stop {
  if ("task" in found)
    return {
      label: label("exercise"),
      href: exerciseHref(slug, found.lessonId, found.task.name),
      title: found.task.title,
    };
  return {
    label: label("lesson"),
    href: lessonHref(slug, found.lesson.id),
    title: found.lesson.title,
  };
}

export function Pager(props: { here: Here }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const back = createMemo(() => {
    const found = previous(
      course.outline,
      props.here.lesson.id,
      props.here.exercise,
    );
    return found && stop(slug(), found, () => "Previous");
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
    return stop(slug(), found, (kind) => `Next ${kind}`);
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
