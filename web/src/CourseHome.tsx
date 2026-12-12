import { For, Match, Show, Switch, createMemo } from "solid-js";
import {
  exercise,
  exercises,
  lessonNumber,
  modules,
  nextUnsolved,
  places,
  tally,
  type Lesson,
  type Module,
} from "./course";
import { href, useReader } from "./reader";
import { TopBar } from "./TopBar";

function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

/** The course's front page: what it is, how far the learner got, and the module list. */
export function CourseHome() {
  const reader = useReader();
  const empty = () => reader.course.lessons.length === 0;
  return (
    <div class="home">
      <TopBar />
      <main class="home-main">
        <section class="home-intro">
          <h1>{reader.course.title}</h1>
          <Show when={reader.course.summary}>
            <p class="home-summary">{reader.course.summary}</p>
          </Show>
          <Facts />
          <Show when={!empty()}>
            <Show when={reader.progress} fallback={<StartLink />}>
              <Standing />
            </Show>
          </Show>
        </section>
        <Show when={!empty()} fallback={<Empty />}>
          <div class="home-modules">
            <For each={modules(reader.course)}>
              {(module) => <ModuleCard module={module} />}
            </For>
          </div>
        </Show>
      </main>
    </div>
  );
}

/** "7 lessons  28 exercises  English". */
function Facts() {
  const reader = useReader();
  const lessons = () => reader.course.lessons.length;
  const total = () =>
    reader.course.lessons.flatMap((item) => exercises(item.steps)).length;
  return (
    <p class="home-facts">
      <span>
        <strong>{lessons()}</strong> {reader.words.lessonsWord(lessons())}
      </span>
      <Show when={lessons() > 0}>
        <span>
          <strong>{total()}</strong> {reader.words.exercisesWord(total())}
        </span>
        <span class="wide">{reader.words.language}</span>
      </Show>
    </p>
  );
}

function StartLink() {
  const reader = useReader();
  const first = () => places(reader.course)[0];
  return (
    <Show when={first()}>
      {(place) => (
        <a
          class="btn btn-primary home-cta"
          href={href(reader.base, place().lesson.id, place().n)}
        >
          {reader.words.start} <span aria-hidden="true">→</span>
        </a>
      )}
    </Show>
  );
}

/** The learner's standing: solved count, then where to go next. */
function Standing() {
  const reader = useReader();
  const names = createMemo(() =>
    reader.course.lessons.flatMap((item) => exercises(item.steps)),
  );
  const count = createMemo(() => tally(names(), reader.progress!.solved()));
  const next = createMemo(() =>
    nextUnsolved(reader.course, reader.progress!.solved()),
  );
  return (
    <div class="home-standing">
      <Show when={count().total > 0}>
        <div class="home-count">
          <span>
            <strong>
              {reader.words.solvedOf(count().done, count().total)}
            </strong>{" "}
            {reader.words.solvedWord}
          </span>
          <span>{percent(count().done, count().total)}%</span>
        </div>
        <span class="progress">
          <span style={{ width: `${percent(count().done, count().total)}%` }} />
        </span>
      </Show>
      <Switch>
        <Match when={count().done > 0 && next()}>
          {(place) => {
            const step = () => place().lesson.steps[place().n - 1]!;
            return (
              <>
                <a
                  class="btn btn-primary home-cta"
                  href={href(reader.base, place().lesson.id, place().n)}
                >
                  {reader.words.continueTo(exercise(step())?.id ?? "")}{" "}
                  <span aria-hidden="true">→</span>
                </a>
                <p class="home-where">
                  {reader.words.where(
                    step().title,
                    lessonNumber(reader.course, place().lesson.id),
                    place().n,
                  )}
                </p>
              </>
            );
          }}
        </Match>
        <Match when={count().total > 0 && count().done === count().total}>
          <p class="home-finished">
            {reader.words.allSolved}{" "}
            <a href={href(reader.base, reader.course.lessons[0]!.id)}>
              {reader.words.readAgain}
            </a>
          </p>
        </Match>
        <Match when={true}>
          <StartLink />
        </Match>
      </Switch>
    </div>
  );
}

/** Solved and total exercises in some lessons, as a line and a small bar, or a count publicly. */
function Tally(props: { lessons: Lesson[] }) {
  const reader = useReader();
  const names = () => props.lessons.flatMap((item) => exercises(item.steps));
  return (
    <Switch>
      <Match when={names().length === 0}>
        <span class="module-tally">
          <span class="wide">{reader.words.readingOnly}</span>
          <span class="narrow">{reader.words.readingShort}</span>
        </span>
      </Match>
      <Match when={reader.progress}>
        {(progress) => {
          const count = () => tally(names(), progress().solved());
          return (
            <span class="module-tally">
              {reader.words.solvedOf(count().done, count().total)}{" "}
              {reader.words.solvedWord}
              <span class="progress module-bar">
                <span
                  style={{ width: `${percent(count().done, count().total)}%` }}
                />
              </span>
            </span>
          );
        }}
      </Match>
      <Match when={true}>
        <span class="module-tally">
          {names().length} {reader.words.exercisesWord(names().length)}
        </span>
      </Match>
    </Switch>
  );
}

/** One unit: a single numbered row when it is one lesson, else a header and lesson rows. */
function ModuleCard(props: { module: Module }) {
  const reader = useReader();
  return (
    <div class="module">
      <Show
        when={props.module.single}
        fallback={
          <>
            <div class="module-head">
              <span class="module-n" />
              <span class="module-title">{props.module.title}</span>
              <Tally
                lessons={props.module.lessons.map((item) => item.lesson)}
              />
            </div>
            <For each={props.module.lessons}>
              {(item) => <LessonRow lesson={item.lesson} n={item.n} />}
            </For>
          </>
        }
      >
        <a
          class="module-head"
          href={href(reader.base, props.module.lessons[0]!.lesson.id)}
        >
          <span class="module-n">{props.module.lessons[0]!.n}</span>
          <span class="module-title">{props.module.title}</span>
          <Tally lessons={[props.module.lessons[0]!.lesson]} />
        </a>
      </Show>
    </div>
  );
}

function LessonRow(props: { lesson: Lesson; n: number }) {
  const reader = useReader();
  const names = () => exercises(props.lesson.steps);
  return (
    <a class="module-lesson" href={href(reader.base, props.lesson.id)}>
      <span class="module-n">{props.n}</span>
      <span>{props.lesson.title}</span>
      <Show
        when={names().length > 0}
        fallback={
          <span class="module-tally">
            <span class="wide">{reader.words.readingOnly}</span>
            <span class="narrow">{reader.words.readingShort}</span>
          </span>
        }
      >
        <span class="dots" role="img" aria-label={dotsLabel(reader, names())}>
          <For each={names()}>
            {(name) => (
              <i class={{ ok: !!reader.progress?.solved().has(name) }} />
            )}
          </For>
        </span>
      </Show>
    </a>
  );
}

function dotsLabel(
  reader: ReturnType<typeof useReader>,
  names: string[],
): string {
  if (!reader.progress)
    return `${names.length} ${reader.words.exercisesWord(names.length)}`;
  const count = tally(names, reader.progress.solved());
  return `${reader.words.solvedOf(count.done, count.total)} ${reader.words.solvedWord}`;
}

/** A course folder without lessons. */
function Empty() {
  const reader = useReader();
  return (
    <div class="home-empty">
      <p class="home-empty-title">{reader.words.noLessons}</p>
      <Show
        when={reader.progress}
        fallback={
          <a class="home-empty-link" href="/">
            {reader.words.toCourses}
          </a>
        }
      >
        <p>{reader.words.noLessonsHelp}</p>
      </Show>
    </div>
  );
}
