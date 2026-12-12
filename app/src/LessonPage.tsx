import { For, Loading, Show, createMemo } from "solid-js";
import { useParams } from "@solidjs/router";
import {
  lesson,
  lessonPage,
  nextLesson,
  previousLesson,
  type Lesson,
  type LessonRef,
  type TaskRef,
} from "./course";
import { CheckIcon } from "./Icons";
import { Missing, MissingText } from "./Missing";
import { GetRising, Pager, Ticks } from "./Parts";
import { Html } from "./Reading";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import { Shell } from "./Shell";

export function LessonPage() {
  const reader = useReader();
  const params = useParams<{ lesson: string }>();
  const entry = createMemo(() => lesson(reader.course, params.lesson));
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
  const reader = useReader();
  const text = createMemo(() => reader.lesson(props.lesson.id));
  return (
    <Show when={text()} fallback={<MissingText />}>
      {(item) => <LessonView lesson={item()} />}
    </Show>
  );
}

/** One lesson as a long page: intro, sections, its exercises, and the way on. */
function LessonView(props: { lesson: Lesson }) {
  const reader = useReader();
  const page = createMemo(() => lessonPage(props.lesson));
  const previous = () => previousLesson(reader.course, props.lesson.id);
  const next = () => nextLesson(reader.course, props.lesson.id);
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
            href: lessonHref(reader.base, previous()!.id),
            title: previous()!.title,
          }
        }
        next={
          next()
            ? {
                href: lessonHref(reader.base, next()!.id),
                title: next()!.title,
              }
            : { href: courseHref(reader.base), title: reader.course.title }
        }
      />
    </article>
  );
}

/** The lesson's exercises, each done on the learner's machine. */
function Practice(props: { lesson: Lesson; tasks: TaskRef[] }) {
  const reader = useReader();
  const words = () => reader.words;
  const solved = (task: TaskRef) => !!reader.progress?.solved().has(task.name);
  return (
    <section>
      <h2>{words().practiceTitle}</h2>
      <p class="practice-lead">{words().practiceLead}</p>
      <ul class="ex-list">
        <For each={props.tasks}>
          {(task) => (
            <li>
              <a
                class="ex-row"
                href={exerciseHref(reader.base, props.lesson.id, task.name)}
              >
                <span class="ex-id">{task.id}</span>
                <span class="ex-name">
                  <Ticks text={task.title} />
                </span>
                <Show when={solved(task)}>
                  <span class="ex-solved">
                    <CheckIcon size={14} />
                    {words().solved}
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
