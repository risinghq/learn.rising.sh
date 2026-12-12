import { For, Match, Show, Switch, createMemo } from "solid-js";
import {
  allExercises,
  exercises,
  nextUnsolved,
  percent,
  tally,
  units,
  type Lesson,
  type UnitView,
} from "./course";
import { GoButton, ThemeButton, Ticks } from "./Parts";
import { Dot, unitLabel } from "./Shell";
import { exerciseHref, lessonHref, useReader } from "./reader";

/** The course's front page: what it teaches, the way in, and one card per unit. */
export function CourseHome() {
  const reader = useReader();
  const empty = () => reader.course.lessons.length === 0;
  return (
    <div class="course">
      <header class="course-hero">
        <div class="course-in">
          <nav class="dash-top">
            <a class="brand" href="/">
              rising
            </a>
            <span class="grow" />
            <ThemeButton label={reader.words.theme} />
          </nav>
          <Show when={reader.progress && !reader.progress.connected()}>
            <p class="banner" role="status">
              {reader.words.disconnected}
            </p>
          </Show>
          <h1>{reader.course.title}</h1>
          <Show when={reader.course.summary}>
            <p class="course-summary">{reader.course.summary}</p>
          </Show>
          <Show when={!empty()}>
            <Way />
          </Show>
        </div>
      </header>
      <div class="course-in">
        <Show when={!empty()} fallback={<Empty />}>
          <ol class="modules">
            <For each={units(reader.course)}>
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
  const reader = useReader();
  const first = () => reader.course.lessons[0]!;
  const start = (label: string) => (
    <GoButton href={lessonHref(reader.base, first().id)} label={label}>
      {first().title}
    </GoButton>
  );
  return (
    <Show when={reader.progress} fallback={start(reader.words.start)}>
      {(progress) => {
        const count = createMemo(() =>
          tally(allExercises(reader.course), progress().solved()),
        );
        const next = createMemo(() =>
          nextUnsolved(reader.course, progress().solved()),
        );
        const pct = () => percent(count().done, count().total);
        return (
          <div class="way">
            <Switch fallback={start(reader.words.start)}>
              <Match when={count().done > 0 && next()}>
                {(spot) => (
                  <GoButton
                    href={exerciseHref(
                      reader.base,
                      spot().lesson.id,
                      spot().task.exercise.name,
                    )}
                    label={reader.words.continue}
                  >
                    {spot().task.exercise.id} <Ticks text={spot().task.title} />
                  </GoButton>
                )}
              </Match>
              <Match when={count().total > 0 && !next()}>
                <p class="way-done">{reader.words.allSolved}</p>
                {start(reader.words.review)}
              </Match>
            </Switch>
            <Show when={count().total > 0}>
              <div class="meter">
                <div class="meter-track">
                  <div class="meter-fill" style={{ "--pct": `${pct()}%` }} />
                </div>
                <span>
                  <b>{pct()}%</b> {reader.words.percentDone}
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
  const reader = useReader();
  const current = createMemo(() =>
    reader.progress
      ? nextUnsolved(reader.course, reader.progress.solved())?.lesson.id
      : undefined,
  );
  return (
    <li class="module">
      <div class="module-info">
        <span class="module-label">{unitLabel(props.unit, reader.words)}</span>
        <h2>{props.unit.name}</h2>
        <Show when={props.unit.summary}>
          <p>{props.unit.summary}</p>
        </Show>
      </div>
      <ul class="tree">
        <For each={props.unit.lessons}>
          {(item) => (
            <LessonRow
              lesson={item.lesson}
              current={item.lesson.id === current()}
            />
          )}
        </For>
      </ul>
    </li>
  );
}

function LessonRow(props: { lesson: Lesson; current: boolean }) {
  const reader = useReader();
  const finished = () => {
    const names = exercises(props.lesson.steps);
    return (
      !!reader.progress &&
      names.length > 0 &&
      names.every((name) => reader.progress!.solved().has(name))
    );
  };
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(reader.base, props.lesson.id)}
        data-state={finished() ? "done" : undefined}
        data-current={props.current ? "" : undefined}
      >
        <Dot done={finished()} />
        <span>{props.lesson.title}</span>
      </a>
    </li>
  );
}

/** A course folder without lessons. */
function Empty() {
  const reader = useReader();
  return (
    <div class="empty">
      <p>{reader.words.noLessons}</p>
      <Show
        when={reader.progress}
        fallback={<a href="/">← {reader.words.toCatalog}</a>}
      >
        <p class="empty-help">{reader.words.noLessonsHelp}</p>
      </Show>
    </div>
  );
}
