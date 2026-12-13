import { For, Loading, Show, createMemo } from "solid-js";
import type { RouteProps } from "@solidjs/router";
import {
  courseHref,
  exerciseHref,
  lesson,
  lessonHref,
  lessonPage,
  nextLesson,
  previousLesson,
  type Lesson,
  type LessonRef,
  type TaskRef,
} from "../../../course";
import { useCourse } from "../../../course-context";
import { CheckIcon } from "../../../Icons";
import { Missing, MissingText } from "../../../Missing";
import { GetRising, Pager, Ticks } from "../../../Parts";
import { Html } from "../../../Reading";
import { Shell } from "../../../Shell";

export default function LessonRoute(props: RouteProps<"/:course/:lesson">) {
  const course = useCourse();
  const entry = createMemo(() => lesson(course.outline, props.params.lesson!));
  return (
    <Show when={entry()} fallback={<Missing />}>
      {(item) => (
        <Shell here={{ lesson: item() }}>
          <Loading on={item().id}>
            <LessonText lesson={item()} />
          </Loading>
        </Shell>
      )}
    </Show>
  );
}

function LessonText(props: { lesson: LessonRef }) {
  const course = useCourse();
  const text = createMemo(() => course.lesson(props.lesson.id));
  return (
    <Show when={text()} fallback={<MissingText />}>
      {(item) => <LessonView lesson={item()} />}
    </Show>
  );
}

/** One lesson as a long page: intro, sections, its exercises, and the way on. */
function LessonView(props: { lesson: Lesson }) {
  const course = useCourse();
  const slug = () => course.outline.slug;
  const page = createMemo(() => lessonPage(props.lesson));
  const previous = () => previousLesson(course.outline, props.lesson.id);
  const next = () => nextLesson(course.outline, props.lesson.id);
  return (
    <article class="read">
      <h1>{props.lesson.title}</h1>
      <Show when={page().intro}>{(intro) => <Html html={intro()} />}</Show>
      <For each={page().sections}>
        {(item) => (
          <section>
            <h2 id={item.id}>
              <Ticks text={item.title} />
            </h2>
            <Html html={item.html} />
          </section>
        )}
      </For>
      <Show when={page().tasks.length > 0}>
        <Practice lesson={props.lesson} tasks={page().tasks} />
      </Show>
      <Pager
        previous={
          previous() && {
            href: lessonHref(slug(), previous()!.id),
            title: previous()!.title,
          }
        }
        next={
          next()
            ? { href: lessonHref(slug(), next()!.id), title: next()!.title }
            : { href: courseHref(slug()), title: course.outline.title }
        }
      />
    </article>
  );
}

function Practice(props: { lesson: Lesson; tasks: TaskRef[] }) {
  const course = useCourse();
  const solved = (task: TaskRef) => !!course.progress?.solved().has(task.name);
  return (
    <section>
      <h2>Your turn</h2>
      <p class="practice-lead">
        Each exercise runs on your machine. You pull it with rising, solve it in
        your editor, and rising tells you when it works.
      </p>
      <ul class="ex-list">
        <For each={props.tasks}>
          {(task) => (
            <li>
              <a
                class="ex-row"
                href={exerciseHref(
                  course.outline.slug,
                  props.lesson.id,
                  task.name,
                )}
              >
                <span class="ex-name">
                  <Ticks text={task.title} />
                </span>
                <Show when={solved(task)}>
                  <span class="ex-solved">
                    <CheckIcon size={14} />
                    Solved
                  </span>
                </Show>
              </a>
            </li>
          )}
        </For>
      </ul>
      <GetRising />
    </section>
  );
}
