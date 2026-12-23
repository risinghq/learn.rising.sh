import {
  For,
  Loading,
  Show,
  createEffect,
  createMemo,
  createSignal,
  type Accessor,
} from "solid-js";
import { useLocation, useNavigate, type RouteProps } from "@solidjs/router";
import {
  courseHref,
  exerciseHref,
  exerciseId,
  exerciseIn,
  findExercise,
  lesson,
  lessonHref,
  type Exercise,
  type Lesson,
  type LessonRef,
  type TaskRef,
} from "../../../lib/course";
import { home, placeHref } from "@learn/course/home";
import { lessonPage } from "@learn/course/page";
import { useCourse } from "../../../lib/course-context";
import { nextUnsolved } from "../../../lib/progress";
import { Complete } from "../../../components/Complete";
import { ExerciseBody } from "../../../components/Exercise";
import { GetStartedLink } from "../../../components/GetStarted";
import { Highlights } from "../../../components/Highlights";
import { ChevronIcon } from "../../../components/Icons";
import { Mark, type MarkState } from "../../../components/Mark";
import { Missing, MissingText } from "../../../components/Missing";
import { OnThisPage, type Heading } from "../../../components/OnThisPage";
import { PageHead } from "../../../components/PageHead";
import { Blocks } from "../../../components/Blocks";
import { Article, Prose } from "../../../components/Reading";
import { Remaining } from "../../../components/Remaining";
import { Shell } from "../../../components/Shell";
import { Ticks } from "../../../components/Ticks";
import styles from "./index.module.css";

export default function LessonRoute(props: RouteProps<"/:course/:lesson">) {
  const course = useCourse();
  const entry = createMemo(() => lesson(course.outline, props.params.lesson!));
  followSection(() => props.params.lesson!);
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
            lesson={item()}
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

/** Opens the lesson that holds the section or exercise now. Only the browser sees a hash, so no server redirect can. */
function followSection(lessonId: Accessor<string>) {
  const course = useCourse();
  const location = useLocation();
  const navigate = useNavigate();
  createEffect(
    () => {
      const hash = location.hash.slice(1);
      const exercise = exerciseIn(hash);
      const place = exercise ? { exercise } : { section: hash };
      const id = home(course.outline, { lesson: lessonId(), ...place });
      return id === lessonId()
        ? undefined
        : placeHref(course.outline.slug, { lesson: id, ...place });
    },
    (moved) => {
      if (moved) navigate(moved, { replace: true });
    },
  );
}

function Headings(props: { lesson: LessonRef }) {
  const course = useCourse();
  const headings = createMemo(async (): Promise<Heading[]> => {
    const item = await course.lesson(props.lesson.id);
    if (!item) return [];
    return lessonPage(item).sections.map(({ id, title }) => ({ id, title }));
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

/**
 * The router looks for the section as soon as the address changes, before the lesson's text is
 * here. A page that is already scrolled was restored by Back or by the browser.
 */
function scrollToSection() {
  if (window.scrollY > 0) return;
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView();
}

function LessonView(props: { lesson: Lesson }) {
  const course = useCourse();
  const page = createMemo(() => lessonPage(props.lesson));
  createEffect(() => props.lesson.id, scrollToSection);
  createEffect(
    () => [course.outline, props.lesson] as const,
    ([outline, item]) => course.keep(outline, item),
  );
  const first = () =>
    [page().opening, ...page().sections.map((item) => item.tasks)].flat()[0];
  const endedUnit = () =>
    course.outline.units.find(
      (unit) =>
        unit.remember?.length && unit.lessons.at(-1) === props.lesson.id,
    );
  return (
    <>
      <Highlights lesson={props.lesson.id} />
      <Article>
        <h1>{props.lesson.title}</h1>
        <Show when={page().intro}>
          {(intro) => <Blocks lede blocks={intro()} lesson={props.lesson.id} />}
        </Show>
        <Show when={first()}>
          {(task) => (
            <HowToPractise
              href={exerciseHref(
                course.outline.slug,
                props.lesson.id,
                task().name,
              )}
            />
          )}
        </Show>
        <Practice lesson={props.lesson} tasks={page().opening} />
        <For each={page().sections}>
          {(item) => (
            <section>
              <h2 id={item.id}>
                <Ticks text={item.title} />
              </h2>
              <Blocks blocks={item.blocks} lesson={props.lesson.id} />
              <Practice lesson={props.lesson} tasks={item.tasks} />
            </section>
          )}
        </For>
        <Show when={!first()}>
          <Complete lessonId={props.lesson.id} />
        </Show>
        <Show when={endedUnit()}>
          {(unit) => <Recap title={unit().title} facts={unit().remember!} />}
        </Show>
        <Show when={lesson(course.outline, props.lesson.id)}>
          {(item) => <Remaining lesson={item()} />}
        </Show>
      </Article>
    </>
  );
}

/** Says once, before the first section, how the exercises below work and how to skip to them. */
function HowToPractise(props: { href: string }) {
  const course = useCourse();
  return (
    <p class={styles.how}>
      Know this already? <a href={props.href}>Start with the first exercise</a>.
      Exercises run on your machine, and rising checks them after every save.
      <Show when={!course.progress}>
        {" "}
        <GetStartedLink page={courseHref(course.outline.slug)} />
      </Show>
    </p>
  );
}

function Practice(props: { lesson: Lesson; tasks: TaskRef[] }) {
  return (
    <Show when={props.tasks.length > 0}>
      <div class={styles.practice} data-no-notes>
        <h3>Your turn</h3>
        <ul class={styles.list}>
          <For each={props.tasks}>
            {(task) => (
              <Show when={findExercise(props.lesson, task.name)}>
                {(found) => <Task task={task} exercise={found().exercise} />}
              </Show>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}

/** An exercise that opens in place, so the learner solves it and reads on. */
function Task(props: { task: TaskRef; exercise: Exercise }) {
  const course = useCourse();
  const location = useLocation();
  const navigate = useNavigate();
  const [box, setBox] = createSignal<HTMLDetailsElement>();
  const state = (): MarkState =>
    course.progress?.solved().has(props.task.name) ? "done" : "todo";
  const isNext = createMemo(
    () =>
      !!course.progress &&
      nextUnsolved(course.outline, course.progress.solved())?.task.name ===
        props.task.name,
  );
  const named = createMemo(
    () => exerciseIn(location.hash.slice(1)) === props.task.name,
  );
  createEffect(
    () => (named() ? box() : undefined),
    (node) => {
      if (node) node.open = true;
    },
  );
  /** A closed exercise leaves the address, so following a link to it again opens it again. */
  const leave = (event: Event & { currentTarget: HTMLDetailsElement }) => {
    if (event.currentTarget.open || !named()) return;
    navigate(location.pathname, { replace: true, scroll: false });
  };
  return (
    <li id={exerciseId(props.task.name)} class={styles.item}>
      <details ref={setBox} class={styles.task} onToggle={leave}>
        <summary class={styles.row}>
          <Mark state={state()} current={isNext()} />
          <span class={styles.title}>
            <Ticks text={props.task.title} />
          </span>
          <Show when={state() === "todo"}>
            <span class={styles.start}>Start</span>
          </Show>
          <ChevronIcon />
        </summary>
        <div class={styles.body}>
          <ExerciseBody exercise={props.exercise} />
        </div>
      </details>
    </li>
  );
}

function Recap(props: { title: string; facts: string[] }) {
  return (
    <section class={styles.recap}>
      <h2>What to remember: {props.title}</h2>
      <Prose>
        <ul>
          <For each={props.facts}>
            {(fact) => (
              <li>
                <Ticks text={fact} />
              </li>
            )}
          </For>
        </ul>
      </Prose>
    </section>
  );
}
