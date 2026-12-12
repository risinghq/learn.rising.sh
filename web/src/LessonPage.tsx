import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import { useParams } from "@solidjs/router";
import {
  lesson,
  lessonNumber,
  lessonPage,
  nextLesson,
  type Lesson,
  type Task,
} from "./course";
import { CheckIcon } from "./Icons";
import { Missing } from "./Missing";
import { ReadOnlyNote, Ticks } from "./Parts";
import { Html } from "./Reading";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";
import { Shell } from "./Shell";

/** A heading counts as read once its top passes this far below the viewport's top. */
const READ_LINE_PX = 120;

export function LessonPage() {
  const reader = useReader();
  const params = useParams<{ lesson: string }>();
  const found = createMemo(() => lesson(reader.course, params.lesson));
  return (
    <Show when={found()} fallback={<Missing />}>
      {(item) => <LessonView lesson={item()} />}
    </Show>
  );
}

/** One lesson as a long page: intro, sections, then its exercises and the way on. */
function LessonView(props: { lesson: Lesson }) {
  const reader = useReader();
  const words = () => reader.words;
  const page = createMemo(() => lessonPage(props.lesson));
  const [article, setArticle] = createSignal<HTMLElement>();
  const [section, setSection] = createSignal<string>();
  createEffect(
    () => [article(), page()] as const,
    ([node]) => {
      if (!node) return;
      const heads = [...node.querySelectorAll<HTMLElement>("h2[id]")];
      let frame = 0;
      const update = () => {
        frame = 0;
        let current: string | undefined;
        for (const head of heads)
          if (head.getBoundingClientRect().top < READ_LINE_PX)
            current = head.id;
        setSection(current);
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      addEventListener("scroll", onScroll, { passive: true });
      return () => {
        removeEventListener("scroll", onScroll);
        cancelAnimationFrame(frame);
      };
    },
  );
  const meta = () =>
    [
      words().lessonMeta(
        lessonNumber(reader.course, props.lesson.id),
        reader.course.lessons.length,
      ),
      page().sections.length > 0 && words().sections(page().sections.length),
      page().tasks.length > 0 && words().exercises(page().tasks.length),
    ]
      .filter(Boolean)
      .join(" · ");
  return (
    <Shell here={{ lesson: props.lesson, section: section() }}>
      <article ref={setArticle} class="read">
        <h1>{props.lesson.title}</h1>
        <p class="meta">{meta()}</p>
        <Show when={page().intro}>
          {(intro) => <Html class="lede" html={intro()} />}
        </Show>
        <For each={page().sections}>
          {(item, i) => (
            <section class={{ "first-section": i() === 0 && !page().intro }}>
              <h2 id={item.id}>
                <Ticks text={item.title} />
              </h2>
              <Html html={item.html} />
            </section>
          )}
        </For>
        <Show when={page().tasks.length > 0}>
          <Exercises lesson={props.lesson} tasks={page().tasks} />
        </Show>
        <div class="end-row">
          <Cta lesson={props.lesson} tasks={page().tasks} />
          <NextLesson lesson={props.lesson} />
        </div>
      </article>
    </Shell>
  );
}

function Exercises(props: { lesson: Lesson; tasks: Task[] }) {
  const reader = useReader();
  const words = () => reader.words;
  const solved = (task: Task) =>
    !!reader.progress?.solved().has(task.exercise.name);
  const next = () =>
    reader.progress ? props.tasks.find((task) => !solved(task)) : undefined;
  return (
    <section>
      <h2 class="ex-title">{words().exercisesTitle}</h2>
      <p class="ex-lead">{words().exercisesLead}</p>
      <ul class="ex-list">
        <For each={props.tasks}>
          {(task) => (
            <li>
              <a
                class="ex-row"
                href={exerciseHref(
                  reader.base,
                  props.lesson.id,
                  task.exercise.name,
                )}
                data-next={next() === task ? "" : undefined}
              >
                <span class="ex-id">{task.exercise.id}</span>
                <span class="ex-name">
                  <b>
                    <Ticks text={task.title} />
                  </b>
                  <span class="ex-slug">{task.exercise.name}</span>
                </span>
                <Show when={solved(task)}>
                  <span class="ex-state ok">
                    <CheckIcon size={14} />
                    {words().solved}
                  </span>
                </Show>
                <Show when={next() === task}>
                  <span class="ex-state next">{words().next}</span>
                </Show>
              </a>
            </li>
          )}
        </For>
      </ul>
      <Show when={!reader.progress}>
        <p class="ro-note">
          <ReadOnlyNote />
        </p>
      </Show>
    </section>
  );
}

/** The lesson's one call to action: its first exercise, or the next one the learner has not solved. */
function Cta(props: { lesson: Lesson; tasks: Task[] }) {
  const reader = useReader();
  const words = () => reader.words;
  const solved = (task: Task) =>
    !!reader.progress?.solved().has(task.exercise.name);
  const target = () =>
    reader.progress
      ? props.tasks.find((task) => !solved(task))
      : props.tasks[0];
  const prefix = () => {
    if (!reader.progress) return words().ctaPublic;
    return props.tasks.some(solved) ? words().ctaContinue : words().ctaStart;
  };
  return (
    <Show when={target()}>
      {(task) => (
        <a
          class="btn btn-primary"
          href={exerciseHref(
            reader.base,
            props.lesson.id,
            task().exercise.name,
          )}
        >
          {prefix()} {task().exercise.id} <Ticks text={task().title} />
        </a>
      )}
    </Show>
  );
}

function NextLesson(props: { lesson: Lesson }) {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <Show
      when={nextLesson(reader.course, props.lesson.id)}
      fallback={
        <a class="next-link" href={courseHref(reader.base)}>
          {words().toCourse} →
        </a>
      }
    >
      {(next) => (
        <a
          class="next-link"
          rel="next"
          href={lessonHref(reader.base, next().id)}
        >
          {words().nextLesson} {next().title} →
        </a>
      )}
    </Show>
  );
}
