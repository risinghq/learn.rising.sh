import { For, Show, createMemo } from "solid-js";
import { GetStarted } from "../../components/GetStarted";
import { ArrowIcon, BookIcon } from "../../components/Icons";
import { LanguageTag } from "../../components/LanguageTag";
import { Mark, type MarkState } from "../../components/Mark";
import { SiteHeader } from "../../components/SiteHeader";
import { Ticks } from "../../components/Ticks";
import {
  exerciseHref,
  lessonHref,
  units,
  type LessonRef,
  type UnitView,
} from "../../lib/course";
import { useCourse } from "../../lib/course-context";
import { nextUnsolved, tally } from "../../lib/progress";
import styles from "./index.module.css";

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export default function CourseHome() {
  const course = useCourse();
  const solved = () => course.progress?.solved() ?? new Set<string>();
  const count = createMemo(() => tally(course.outline, solved()));
  const next = createMemo(() => nextUnsolved(course.outline, solved()));
  return (
    <>
      <SiteHeader />
      <main class={["page", styles.home]}>
        <div class={styles.hero}>
          <h1>{course.outline.title}</h1>
          <p class={styles.lede}>{course.outline.tagline}</p>
          <div class={styles.facts}>
            <LanguageTag language={course.outline.language} />
            <span>{plural(course.outline.lessons.length, "lesson")}</span>
            <span>
              {count().total > 0
                ? plural(count().total, "exercise")
                : "Reading only"}
            </span>
          </div>
          <Show when={course.progress && count().total > 0}>
            <div class={styles.progress}>
              <div class="track">
                <span style={{ width: `${count().percent}%` }} />
              </div>
              <span>
                {count().done} of {count().total} done
              </span>
            </div>
          </Show>
          <Show when={course.outline.lessons[0]}>
            {(first) => (
              <div class={styles.action}>
                <Show
                  when={count().done > 0 && next()}
                  fallback={
                    <a
                      class="button primary"
                      href={lessonHref(course.outline.slug, first().id)}
                    >
                      {count().total > 0 && !next() ? "Read it again" : "Start"}
                      <ArrowIcon />
                    </a>
                  }
                >
                  {(spot) => (
                    <a
                      class="button primary"
                      href={exerciseHref(
                        course.outline.slug,
                        spot().lesson.id,
                        spot().task.name,
                      )}
                    >
                      <span>
                        Continue: <Ticks text={spot().task.title} />
                      </span>
                      <ArrowIcon />
                    </a>
                  )}
                </Show>
              </div>
            )}
          </Show>
        </div>
        <Show when={!course.progress && count().total > 0}>
          <GetStarted
            example={course.outline.slug}
            course={{ title: course.outline.title }}
          />
        </Show>
        <Show
          when={course.outline.lessons.length > 0}
          fallback={
            <div class={styles.empty}>
              <p>This course has no lessons yet.</p>
              <a class="button" href="/">
                <ArrowIcon back />
                All courses
              </a>
            </div>
          }
        >
          <section class={styles.lessons}>
            <h2>Lessons</h2>
            <div class={styles.list}>
              <For each={units(course.outline)}>
                {(unit) => (
                  <UnitBlock
                    unit={unit}
                    solved={solved()}
                    next={course.progress ? next()?.task.name : undefined}
                  />
                )}
              </For>
            </div>
          </section>
        </Show>
      </main>
    </>
  );
}

function UnitBlock(props: {
  unit: UnitView;
  solved: ReadonlySet<string>;
  next: string | undefined;
}) {
  return (
    <div class={styles.unit}>
      <Show when={props.unit.lessons.length > 1}>
        <div class={styles.unitHead}>
          <span>Unit: {props.unit.title}</span>
          <Show when={props.unit.summary}>
            <p>{props.unit.summary}</p>
          </Show>
        </div>
      </Show>
      <For each={props.unit.lessons}>
        {(item) => (
          <LessonRow lesson={item} solved={props.solved} next={props.next} />
        )}
      </For>
    </div>
  );
}

function LessonRow(props: {
  lesson: LessonRef;
  solved: ReadonlySet<string>;
  next: string | undefined;
}) {
  const course = useCourse();
  const number = () => course.outline.lessons.indexOf(props.lesson) + 1;
  const state = (name: string): MarkState =>
    props.solved.has(name) ? "done" : name === props.next ? "next" : "todo";
  return (
    <div class={styles.row}>
      <div class={styles.rowHead}>
        <span class={styles.number}>{number()}</span>
        <a href={lessonHref(course.outline.slug, props.lesson.id)}>
          <Ticks text={props.lesson.title} />
        </a>
      </div>
      <Show
        when={props.lesson.tasks.length > 0}
        fallback={
          <div class={styles.reading}>
            <BookIcon />
            Reading, no exercises
          </div>
        }
      >
        <ul class={styles.exercises}>
          <For each={props.lesson.tasks}>
            {(task) => (
              <li>
                <a
                  href={exerciseHref(
                    course.outline.slug,
                    props.lesson.id,
                    task.name,
                  )}
                >
                  <Mark state={state(task.name)} big />
                  <span>
                    <Ticks text={task.title} />
                  </span>
                  <Show when={state(task.name) === "next"}>
                    <span class="pill next">Next</span>
                  </Show>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
