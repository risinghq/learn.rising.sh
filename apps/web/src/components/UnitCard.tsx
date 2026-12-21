import { For, Show, createMemo, createSignal, onSettled } from "solid-js";
import {
  artUrl,
  exerciseHref,
  lessonHref,
  type LessonRef,
  type UnitView,
} from "../lib/course";
import { useCourse } from "../lib/course-context";
import { plural } from "../lib/plural";
import { finished, tallyLessons } from "../lib/progress";
import { ChevronIcon } from "./Icons";
import { Mark, type MarkState } from "./Mark";
import { Ticks } from "./Ticks";
import { Track } from "./Track";
import styles from "./UnitCard.module.css";

/** A unit with more rows than fit its 500px window scrolls inside the card until expanded. */
const FOLD_ROWS = 11;

export function UnitCard(props: {
  unit: UnitView;
  head: boolean;
  solved: ReadonlySet<string>;
  next: string | undefined;
}) {
  const course = useCourse();
  const listId = `unit-${props.unit.n}-lessons`;
  const tasks = () => props.unit.lessons.flatMap((item) => item.tasks);
  const steps = createMemo(() =>
    tallyLessons(props.unit.lessons, props.solved),
  );
  const complete = () =>
    !!course.progress && steps().total > 0 && steps().done === steps().total;
  const rows = () =>
    props.unit.lessons.reduce((sum, item) => sum + 1 + item.tasks.length, 0);
  const long = () => rows() > FOLD_ROWS;
  const [open, setOpen] = createSignal(false);
  const folded = () => long() && !open();
  const [list, setList] = createSignal<HTMLOListElement>();
  onSettled(() => {
    const ol = list();
    const row = ol?.querySelector<HTMLElement>("[data-current]");
    if (!ol || !row || !folded()) return;
    ol.scrollTop =
      row.getBoundingClientRect().top -
      ol.getBoundingClientRect().top +
      ol.scrollTop -
      48;
  });
  const meta = () =>
    [
      plural(props.unit.lessons.length, "lesson"),
      tasks().length > 0 ? plural(tasks().length, "exercise") : "Reading only",
    ].join(" · ");
  return (
    <article class={[styles.unit, { [styles.complete]: complete() }]}>
      <Show when={complete()}>
        <div class={styles.sashClip}>
          <span
            class={styles.sash}
            role="img"
            aria-label="Every exercise in this unit is solved"
          >
            Done
          </span>
        </div>
      </Show>
      <Show when={props.head}>
        <div class={styles.unitText}>
          <Show when={props.unit.art}>
            {(art) => (
              <img
                class={styles.unitArt}
                src={artUrl(course.outline, art())}
                alt=""
                width="320"
                height="320"
                loading="lazy"
              />
            )}
          </Show>
          <span class={styles.unitN}>Unit {props.unit.n}</span>
          <h3>{props.unit.title}</h3>
          <Show when={props.unit.summary}>
            <p>{props.unit.summary}</p>
          </Show>
          <div class={styles.unitFoot}>
            <span class={styles.unitMeta}>{meta()}</span>
            <Show when={course.progress && steps().total > 0}>
              <div class={styles.unitProgress}>
                <Track class={styles.unitTrack} percent={steps().percent} />
                <span>
                  {steps().done} of {steps().total} done
                </span>
              </div>
            </Show>
          </div>
        </div>
      </Show>
      <div class={styles.fold} data-folded={folded() ? "" : undefined}>
        <ol class={styles.lessons} id={listId} ref={setList}>
          <For each={props.unit.lessons}>
            {(item) => (
              <LessonRow
                lesson={item}
                solved={props.solved}
                next={props.next}
              />
            )}
          </For>
        </ol>
        <Show when={long()}>
          <button
            type="button"
            class={styles.more}
            aria-expanded={open() ? "true" : "false"}
            aria-controls={listId}
            onClick={() => setOpen((value) => !value)}
          >
            {open()
              ? "Show fewer lessons"
              : `Show all ${props.unit.lessons.length} lessons`}
            <ChevronIcon />
          </button>
        </Show>
      </div>
    </article>
  );
}

function LessonRow(props: {
  lesson: LessonRef;
  solved: ReadonlySet<string>;
  next: string | undefined;
}) {
  const course = useCourse();
  const state = (): MarkState =>
    finished(props.lesson, props.solved) ? "done" : "todo";
  const current = () =>
    props.lesson.tasks.some((task) => task.name === props.next);
  const taskState = (name: string): MarkState =>
    props.solved.has(name) ? "done" : "todo";
  return (
    <>
      <li class={styles.lesson} data-current={current() ? "" : undefined}>
        <Mark state={state()} current={current()} />
        <div class={styles.rowText}>
          <a href={lessonHref(course.outline.slug, props.lesson.id)}>
            <Ticks text={props.lesson.title} />
          </a>
          <Show when={props.lesson.tasks.length === 0}>
            <span class={styles.rowMeta}>Reading</span>
          </Show>
        </div>
      </li>
      <For each={props.lesson.tasks}>
        {(task, i) => (
          <li
            class={[
              styles.task,
              {
                [styles.taskFirst]: i() === 0,
                [styles.taskLast]: i() === props.lesson.tasks.length - 1,
              },
            ]}
          >
            <Mark
              state={taskState(task.name)}
              current={task.name === props.next}
            />
            <div class={styles.rowText}>
              <a
                href={exerciseHref(
                  course.outline.slug,
                  props.lesson.id,
                  task.name,
                )}
              >
                <Ticks text={task.title} />
              </a>
              <Show when={task.name === props.next}>
                <span class={styles.rowMeta}>
                  <span class="pill next">Next</span>
                </span>
              </Show>
            </div>
          </li>
        )}
      </For>
    </>
  );
}
