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
import { ReadOnlyNote, ThemeButton } from "./Parts";
import { Dot, unitLabel } from "./Shell";
import { courseHref, exerciseHref, lessonHref, useReader } from "./reader";

/** The course's front page: what it is, how far the learner got, and one card per unit. */
export function CourseHome() {
  const reader = useReader();
  const empty = () => reader.course.lessons.length === 0;
  return (
    <div class="frame">
      <div class="wrap">
        <header class="wrap-top">
          <a
            class="brand"
            href={reader.progress ? courseHref(reader.base) : "/"}
          >
            rising
          </a>
          <span class="grow" />
          <ThemeButton label={reader.words.theme} />
        </header>
        <Show when={reader.progress && !reader.progress.connected()}>
          <p class="banner" role="status">
            {reader.words.disconnected}
          </p>
        </Show>
        <section class="hero">
          <div>
            <h1>{reader.course.title}</h1>
            <Show when={reader.course.summary}>
              <p class="summary">{reader.course.summary}</p>
            </Show>
            <Show when={!empty()}>
              <CourseMeta />
            </Show>
          </div>
          <Show when={!empty()}>
            <Panel />
          </Show>
        </section>
        <Show when={!empty()} fallback={<Empty />}>
          <ol class="units">
            <For each={units(reader.course)}>
              {(unit) => <UnitCard unit={unit} />}
            </For>
          </ol>
        </Show>
      </div>
    </div>
  );
}

/** "7 lecciones · 28 ejercicios · Español". */
function CourseMeta() {
  const reader = useReader();
  const total = () => allExercises(reader.course).length;
  return (
    <p class="course-meta">
      {reader.words.lessons(reader.course.lessons.length)}
      <Show when={total() > 0}>
        {" "}
        · {reader.words.exercises(total())}
      </Show> ·{" "}
      {reader.words.language}
    </p>
  );
}

/** Progress and the one next step: continue, start, or read again once all is solved. */
function Panel() {
  const reader = useReader();
  const first = () => reader.course.lessons[0]!;
  return (
    <div class="panel">
      <Show
        when={reader.progress}
        fallback={
          <>
            <a
              class="btn btn-primary"
              href={lessonHref(reader.base, first().id)}
            >
              {reader.words.publicStart} <span aria-hidden="true">→</span>
            </a>
            <p class="panel-note">
              <ReadOnlyNote />
            </p>
          </>
        }
      >
        {(progress) => {
          const count = createMemo(() =>
            tally(allExercises(reader.course), progress().solved()),
          );
          const next = createMemo(() =>
            nextUnsolved(reader.course, progress().solved()),
          );
          const pct = () => percent(count().done, count().total);
          return (
            <>
              <Show when={count().total > 0}>
                <div class="progress-label">
                  <span>
                    <b>{pct()}%</b> {reader.words.percentDone}
                  </span>
                  <span>
                    {reader.words.progress(count().done, count().total)}
                  </span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style={{ "--pct": `${pct()}%` }} />
                </div>
              </Show>
              <Switch>
                <Match when={count().done > 0 && next()}>
                  {(spot) => (
                    <a
                      class="btn btn-primary"
                      href={exerciseHref(
                        reader.base,
                        spot().lesson.id,
                        spot().task.exercise.name,
                      )}
                    >
                      {reader.words.continueTo(spot().task.exercise.id)}{" "}
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </Match>
                <Match
                  when={count().total > 0 && count().done === count().total}
                >
                  <p class="panel-done">{reader.words.allSolved}</p>
                  <a
                    class="btn btn-secondary"
                    href={lessonHref(reader.base, first().id)}
                  >
                    {reader.words.readFromStart}
                  </a>
                </Match>
                <Match when={true}>
                  <a
                    class="btn btn-primary"
                    href={lessonHref(reader.base, first().id)}
                  >
                    {reader.words.start} <span aria-hidden="true">→</span>
                  </a>
                </Match>
              </Switch>
            </>
          );
        }}
      </Show>
    </div>
  );
}

function UnitCard(props: { unit: UnitView }) {
  const reader = useReader();
  const solved = (name: string) => !!reader.progress?.solved().has(name);
  const names = () =>
    props.unit.lessons.flatMap((item) => exercises(item.lesson.steps));
  const current = createMemo(() =>
    reader.progress
      ? nextUnsolved(reader.course, reader.progress.solved())?.lesson.id
      : undefined,
  );
  const meta = () => {
    const lessons = reader.words.lessons(props.unit.lessons.length);
    if (names().length === 0) return lessons;
    if (!reader.progress)
      return `${lessons} · ${reader.words.exercises(names().length)}`;
    const count = tally(names(), reader.progress.solved());
    return `${lessons} · ${reader.words.solvedOf(count.done, count.total)}`;
  };
  return (
    <li class="unit-card">
      <div class="unit-info">
        <span class="unit-label">{unitLabel(props.unit, reader.words)}</span>
        <h2 class="unit-name">{props.unit.name}</h2>
        <span class="unit-meta">{meta()}</span>
      </div>
      <div class="tree-side">
        <ul class="tree">
          <For each={props.unit.lessons}>
            {(item) => (
              <LessonRow
                lesson={item.lesson}
                n={item.n}
                current={item.lesson.id === current()}
                solved={solved}
              />
            )}
          </For>
        </ul>
      </div>
    </li>
  );
}

function LessonRow(props: {
  lesson: Lesson;
  n: number;
  current: boolean;
  solved: (name: string) => boolean;
}) {
  const reader = useReader();
  const names = () => exercises(props.lesson.steps);
  const done = () => names().filter(props.solved).length;
  const finished = () => names().length > 0 && done() === names().length;
  return (
    <li>
      <a
        class="tree-node"
        href={lessonHref(reader.base, props.lesson.id)}
        data-state={finished() ? "done" : undefined}
        data-current={props.current ? "" : undefined}
      >
        <Dot done={finished()} />
        <span class="lesson-n">{props.n}</span>
        <span class="lesson-title">{props.lesson.title}</span>
        <span class="lesson-count">
          <Show when={reader.progress && names().length > 0}>
            {done()}/{names().length}
          </Show>
        </span>
      </a>
    </li>
  );
}

/** A course folder without lessons. */
function Empty() {
  const reader = useReader();
  return (
    <div class="empty-card">
      <p>{reader.words.noLessons}</p>
      <Show
        when={reader.progress}
        fallback={
          <a class="btn btn-secondary" href="/">
            ← {reader.words.toCourses}
          </a>
        }
      >
        <p class="empty-help">{reader.words.noLessonsHelp}</p>
      </Show>
    </div>
  );
}
