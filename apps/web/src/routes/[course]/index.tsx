import { fileUrl } from "@learn/course/layout";
import { For, Show, createMemo } from "solid-js";
import { GetStarted } from "../../components/GetStarted";
import { ArrowIcon, BookIcon } from "../../components/Icons";
import { LanguageTag } from "../../components/LanguageTag";
import { Mark, type MarkState } from "../../components/Mark";
import { SiteHeader } from "../../components/SiteHeader";
import { Ticks } from "../../components/Ticks";
import { useBookmark, type Place } from "../../lib/bookmark";
import {
  exerciseHref,
  lesson,
  lessonHref,
  units,
  type LessonRef,
  type Outline,
  type UnitView,
} from "../../lib/course";
import { useCourse } from "../../lib/course-context";
import { finished, nextUnsolved, tally } from "../../lib/progress";
import styles from "./index.module.css";

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

function artUrl(course: Outline, art: string): string {
  return fileUrl(course.slug, course.revision, `art/${art}.webp`);
}

type Resume = { href: string; title: string };

/** The bookmark's page, when it still names a lesson of this course. */
function bookmarked(
  course: Outline,
  at: Place | undefined,
): Resume | undefined {
  const found = at && lesson(course, at.lesson);
  if (!found) return undefined;
  const task = found.tasks.find((item) => item.name === at.exercise);
  return task
    ? {
        href: exerciseHref(course.slug, found.id, task.name),
        title: task.title,
      }
    : { href: lessonHref(course.slug, found.id), title: found.title };
}

export default function CourseHome() {
  const course = useCourse();
  const solved = () => course.progress?.solved() ?? new Set<string>();
  const count = createMemo(() => tally(course.outline, solved()));
  const next = createMemo(() => nextUnsolved(course.outline, solved()));
  const bookmark = useBookmark(() => course.outline.slug);
  const resume = createMemo((): Resume | undefined => {
    const marked = bookmarked(course.outline, bookmark.at());
    if (marked) return marked;
    const spot = count().done > 0 ? next() : undefined;
    return (
      spot && {
        href: exerciseHref(course.outline.slug, spot.lesson.id, spot.task.name),
        title: spot.task.title,
      }
    );
  });
  const sectioned = () => course.outline.units.length > 1;
  return (
    <>
      <SiteHeader />
      <main class={["page", styles.home]}>
        <div class={styles.hero}>
          <Show when={course.outline.art}>
            {(art) => (
              <img
                class={styles.cover}
                src={artUrl(course.outline, art())}
                alt=""
                width="1600"
                height="900"
              />
            )}
          </Show>
          <div class={styles.intro}>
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
                    when={resume()}
                    fallback={
                      <a
                        class="button primary"
                        href={lessonHref(course.outline.slug, first().id)}
                      >
                        {count().total > 0 && !next()
                          ? "Read it again"
                          : "Start"}
                        <ArrowIcon />
                      </a>
                    }
                  >
                    {(place) => (
                      <a class="button primary" href={place().href}>
                        <span>
                          Resume: <Ticks text={place().title} />
                        </span>
                        <ArrowIcon />
                      </a>
                    )}
                  </Show>
                </div>
              )}
            </Show>
          </div>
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
            <h2>
              {sectioned()
                ? plural(course.outline.units.length, "unit")
                : "Lessons"}
            </h2>
            <For each={units(course.outline)}>
              {(unit) => (
                <UnitCard
                  unit={unit}
                  head={sectioned()}
                  solved={solved()}
                  next={course.progress ? next()?.task.name : undefined}
                />
              )}
            </For>
          </section>
        </Show>
      </main>
    </>
  );
}

function UnitCard(props: {
  unit: UnitView;
  head: boolean;
  solved: ReadonlySet<string>;
  next: string | undefined;
}) {
  const course = useCourse();
  const tasks = () => props.unit.lessons.flatMap((item) => item.tasks);
  const done = () =>
    tasks().filter((task) => props.solved.has(task.name)).length;
  const complete = () => tasks().length > 0 && done() === tasks().length;
  const facts = (): string[] => [
    `Unit ${props.unit.n}`,
    plural(props.unit.lessons.length, "lesson"),
    ...(course.progress && tasks().length > 0
      ? [`${done()} of ${tasks().length} done`]
      : []),
  ];
  return (
    <article class={styles.unit}>
      <Show when={props.head}>
        <header class={styles.unitHead}>
          <Show when={props.unit.art}>
            {(art) => (
              <img
                class={styles.unitArt}
                src={artUrl(course.outline, art())}
                alt=""
                width="800"
                height="800"
                loading="lazy"
              />
            )}
          </Show>
          <div class={styles.unitText}>
            <h3>{props.unit.title}</h3>
            <Show when={props.unit.summary}>
              <p>{props.unit.summary}</p>
            </Show>
            <div class={styles.unitFacts}>
              <For each={facts()}>{(fact) => <span>{fact}</span>}</For>
            </div>
          </div>
          <Show when={complete()}>
            <span
              class={styles.ribbon}
              role="img"
              aria-label="Every exercise in this unit is solved"
            >
              Done
            </span>
          </Show>
        </header>
      </Show>
      <For each={props.unit.lessons}>
        {(item) => (
          <LessonRow lesson={item} solved={props.solved} next={props.next} />
        )}
      </For>
    </article>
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
        <span class={styles.number}>
          <Show when={finished(props.lesson, props.solved)} fallback={number()}>
            <Mark state="done" />
          </Show>
        </span>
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
