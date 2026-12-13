import { For, Match, Show, Switch, createMemo } from "solid-js";
import {
  allExercises,
  exerciseHref,
  lessonHref,
  names,
  nextUnsolved,
  percent,
  tally,
  units,
  type LessonRef,
  type UnitView,
} from "../../course";
import { useCourse } from "../../course-context";
import { GoButton, ThemeButton, Ticks } from "../../Parts";
import { Dot } from "../../Shell";

/** The course's front page: what it teaches, the way in, and one card per unit. */
export default function CourseHome() {
  const course = useCourse();
  const empty = () => course.outline.lessons.length === 0;
  return (
    <div class="course">
      <header class="course-hero">
        <div class="course-in">
          <nav class="dash-top">
            <a class="brand" href="/">
              rising
            </a>
            <span class="grow" />
            <ThemeButton />
          </nav>
          <h1>{course.outline.title}</h1>
          <Show when={course.outline.summary}>
            <p class="course-summary">{course.outline.summary}</p>
          </Show>
          <Show when={!empty()}>
            <Way />
          </Show>
        </div>
      </header>
      <div class="course-in">
        <Show when={!empty()} fallback={<Empty />}>
          <ol class="modules">
            <For each={units(course.outline)}>
              {(unit) => <Module unit={unit} />}
            </For>
          </ol>
        </Show>
      </div>
    </div>
  );
}

/** The one way in: start, continue at the next unsolved exercise, or read again when all is solved. */
function Way() {
  const course = useCourse();
  const first = () => course.outline.lessons[0]!;
  const start = (label: string) => (
    <GoButton href={lessonHref(course.outline.slug, first().id)} label={label}>
      {first().title}
    </GoButton>
  );
  return (
    <Show when={course.progress} fallback={start("Start with")}>
      {(progress) => {
        const count = createMemo(() =>
          tally(allExercises(course.outline), progress().solved()),
        );
        const next = createMemo(() =>
          nextUnsolved(course.outline, progress().solved()),
        );
        const pct = () => percent(count().done, count().total);
        return (
          <div class="way">
            <Switch fallback={start("Start with")}>
              <Match when={count().done > 0 && next()}>
                {(spot) => (
                  <GoButton
                    href={exerciseHref(
                      course.outline.slug,
                      spot().lesson.id,
                      spot().task.name,
                    )}
                    label="Continue with"
                  >
                    <Ticks text={spot().task.title} />
                  </GoButton>
                )}
              </Match>
              <Match when={count().total > 0 && !next()}>
                <p class="way-done">You solved every exercise. Well done.</p>
                {start("Read it again from")}
              </Match>
            </Switch>
            <Show when={count().total > 0}>
              <div class="meter">
                <div class="meter-track">
                  <div class="meter-fill" style={{ "--pct": `${pct()}%` }} />
                </div>
                <span>
                  <b>{pct()}%</b> complete
                </span>
              </div>
            </Show>
          </div>
        );
      }}
    </Show>
  );
}

function Module(props: { unit: UnitView }) {
  const course = useCourse();
  const current = createMemo(() =>
    course.progress
      ? nextUnsolved(course.outline, course.progress.solved())?.lesson.id
      : undefined,
  );
  return (
    <li class="module">
      <div class="module-info">
        <span class="module-label">Unit {props.unit.n}</span>
        <h2>{props.unit.title}</h2>
        <Show when={props.unit.summary}>
          <p>{props.unit.summary}</p>
        </Show>
      </div>
      <ul class="tree">
        <For each={props.unit.lessons}>
          {(item) => (
            <LessonRow lesson={item} current={item.id === current()} />
          )}
        </For>
      </ul>
    </li>
  );
}

function LessonRow(props: { lesson: LessonRef; current: boolean }) {
  const course = useCourse();
  const finished = () => {
    const list = names(props.lesson);
    return (
      !!course.progress &&
      list.length > 0 &&
      list.every((name) => course.progress!.solved().has(name))
    );
  };
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(course.outline.slug, props.lesson.id)}
        data-state={finished() ? "done" : undefined}
        data-current={props.current ? "" : undefined}
      >
        <Dot done={finished()} />
        <span>{props.lesson.title}</span>
      </a>
    </li>
  );
}

function Empty() {
  return (
    <div class="empty">
      <p>This course has no lessons yet.</p>
      <a href="/">← All courses</a>
    </div>
  );
}
