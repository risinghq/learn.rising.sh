import { For, Loading, Show, createMemo } from "solid-js";
import type { RouteProps } from "@solidjs/router";
import {
  courseHref,
  exerciseHref,
  lesson,
  lessonHref,
  lessonPage,
  type Lesson,
  type LessonRef,
  type TaskRef,
} from "../../../lib/course";
import { useCourse } from "../../../lib/course-context";
import { nextUnsolved } from "../../../lib/progress";
import { Complete } from "../../../components/Complete";
import { GetStartedLink } from "../../../components/GetStarted";
import { Highlights } from "../../../components/Highlights";
import { Mark, type MarkState } from "../../../components/Mark";
import { Missing, MissingText } from "../../../components/Missing";
import { OnThisPage, type Heading } from "../../../components/OnThisPage";
import { PageHead } from "../../../components/PageHead";
import { Article, Html } from "../../../components/Reading";
import { Shell } from "../../../components/Shell";
import { Ticks } from "../../../components/Ticks";
import styles from "./index.module.css";

export default function LessonRoute(props: RouteProps<"/:course/:lesson">) {
  const course = useCourse();
  const entry = createMemo(() => lesson(course.outline, props.params.lesson!));
  return (
    <Show when={entry()} fallback={<Missing />}>
      {(item) => (
        <>
          <PageHead
            trail={[item().title, course.outline.title]}
            path={lessonHref(course.outline.slug, item().id)}
            description={item().summary}
          />
          <Shell
            here={{ lesson: item() }}
            rail={
              <Loading on={item().id}>
                <Headings lesson={item()} />
              </Loading>
            }
          >
            <Loading on={item().id}>
              <LessonText lesson={item()} />
            </Loading>
          </Shell>
        </>
      )}
    </Show>
  );
}

const PRACTICE_ID = "your-turn";

function Headings(props: { lesson: LessonRef }) {
  const course = useCourse();
  const headings = createMemo(async (): Promise<Heading[]> => {
    const item = await course.lesson(props.lesson.id);
    if (!item) return [];
    const page = lessonPage(item);
    const practice =
      page.tasks.length > 0 ? [{ id: PRACTICE_ID, title: "Your turn" }] : [];
    return [
      ...page.sections.map(({ id, title }) => ({ id, title })),
      ...practice,
    ];
  });
  return (
    <Show when={headings().length > 1}>
      <OnThisPage headings={headings()} />
    </Show>
  );
}

function LessonText(props: { lesson: LessonRef }) {
  const course = useCourse();
  const text = createMemo(() => course.lesson(props.lesson.id));
  const back = () => ({
    href: courseHref(course.outline.slug),
    label: `Back to ${course.outline.title}`,
  });
  return (
    <Show when={text()} fallback={<MissingText back={back()} />}>
      {(item) => <LessonView lesson={item()} />}
    </Show>
  );
}

function LessonView(props: { lesson: Lesson }) {
  const course = useCourse();
  const page = createMemo(() => lessonPage(props.lesson));
  const endedUnit = () =>
    course.outline.units.find(
      (unit) =>
        unit.lessons.length > 1 && unit.lessons.at(-1) === props.lesson.id,
    );
  return (
    <>
      <Highlights lesson={props.lesson.id} />
      <Article>
        <h1>{props.lesson.title}</h1>
        <Show when={page().intro}>
          {(intro) => <Html lede html={intro()} />}
        </Show>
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
        <Show when={page().tasks.length === 0}>
          <Complete lessonId={props.lesson.id} />
        </Show>
        <Show when={endedUnit()}>{(unit) => <Recap unit={unit()} />}</Show>
      </Article>
    </>
  );
}

function Practice(props: { lesson: Lesson; tasks: TaskRef[] }) {
  const course = useCourse();
  const next = createMemo(() =>
    course.progress
      ? nextUnsolved(course.outline, course.progress.solved())?.task.name
      : undefined,
  );
  const state = (task: TaskRef): MarkState =>
    course.progress?.solved().has(task.name) ? "done" : "todo";
  const isNext = (task: TaskRef) => task.name === next();
  return (
    <section class={styles.practice}>
      <h2 id={PRACTICE_ID}>Your turn</h2>
      <p>
        Each exercise runs on your machine. rising creates it, checks it after
        every save, and tells you when it works.
        <Show when={!course.progress}>
          {" "}
          <GetStartedLink page={courseHref(course.outline.slug)} />
        </Show>
      </p>
      <ul class={styles.list}>
        <For each={props.tasks}>
          {(task) => (
            <li>
              <a
                class={styles.row}
                href={exerciseHref(
                  course.outline.slug,
                  props.lesson.id,
                  task.name,
                )}
              >
                <Mark state={state(task)} current={isNext(task)} />
                <span class={styles.title}>
                  <Ticks text={task.title} />
                </span>
                <Show when={isNext(task)}>
                  <span class="pill next">Next</span>
                </Show>
              </a>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}

type OutlineUnit = ReturnType<typeof useCourse>["outline"]["units"][number];

/** The end of a unit: its summary and every exercise the unit asked for. */
function Recap(props: { unit: OutlineUnit }) {
  const course = useCourse();
  const rows = createMemo(() =>
    props.unit.lessons.flatMap((id) =>
      (course.outline.lessons.find((item) => item.id === id)?.tasks ?? []).map(
        (task) => ({ task, lesson: id }),
      ),
    ),
  );
  const state = (name: string): MarkState =>
    course.progress?.solved().has(name) ? "done" : "todo";
  return (
    <Show when={rows().length > 0}>
      <section class={styles.recap}>
        <h2>Recap: {props.unit.title}</h2>
        <p>{props.unit.summary}</p>
        <ul class={styles.list}>
          <For each={rows()}>
            {(row) => (
              <li>
                <a
                  class={styles.row}
                  href={exerciseHref(
                    course.outline.slug,
                    row.lesson,
                    row.task.name,
                  )}
                >
                  <Mark state={state(row.task.name)} />
                  <span class={styles.title}>
                    <Ticks text={row.task.title} />
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </section>
    </Show>
  );
}
