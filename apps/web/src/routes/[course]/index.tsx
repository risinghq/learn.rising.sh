import { fileUrl } from "@learn/course/layout";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { GetStarted } from "../../components/GetStarted";
import { ArrowIcon, ChevronIcon } from "../../components/Icons";
import { LanguageTag } from "../../components/LanguageTag";
import { Mark, type MarkState } from "../../components/Mark";
import { PageHead } from "../../components/PageHead";
import { SiteHeader } from "../../components/SiteHeader";
import { Ticks } from "../../components/Ticks";
import { Track } from "../../components/Track";
import type { Bookmark } from "../../lib/saved";
import { useShelf } from "../../lib/shelf";
import {
  courseHref,
  exerciseHref,
  lesson,
  lessonHref,
  units,
  type LessonRef,
  type Outline,
  type UnitView,
  credits,
} from "../../lib/course";
import { certificateHref } from "../../lib/certificate";
import { useCourse } from "../../lib/course-context";
import {
  finished,
  nextUnsolved,
  tally,
  tallyLessons,
} from "../../lib/progress";
import styles from "./index.module.css";

/** A unit with more rows than fit its 500px window scrolls inside the card until expanded. */
const FOLD_ROWS = 11;

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

function duration(minutes: number): string {
  if (minutes < 90)
    return `${Math.max(5, Math.round(minutes / 5) * 5)} minutes`;
  return `About ${Math.round(minutes / 60)} hours`;
}

function artUrl(course: Outline, art: string): string {
  return fileUrl(course.slug, course.revision, `art/${art}.webp`);
}

type Resume = { href: string; title: string };

/** The bookmark's page, when it still names a lesson of this course. */
function bookmarked(
  course: Outline,
  at: Bookmark | undefined,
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
  const nextTask = () => (course.progress ? next()?.task.name : undefined);
  const complete = () => count().total > 0 && count().done === count().total;
  const shelf = useShelf(() => course.outline.slug);
  const resume = createMemo((): Resume | undefined => {
    const marked = bookmarked(
      course.outline,
      shelf
        .bookmarks()
        .reduce<Bookmark | undefined>(
          (latest, item) => (!latest || item.at > latest.at ? item : latest),
          undefined,
        ),
    );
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
  const [hero, setHero] = createSignal<HTMLElement>();
  const [away, setAway] = createSignal(false);
  createEffect(hero, (el) => {
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => {
      setAway(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    });
    watch.observe(el);
    return () => watch.disconnect();
  });
  const barHref = () =>
    resume()?.href ??
    lessonHref(course.outline.slug, course.outline.lessons[0]?.id ?? "");
  return (
    <>
      <PageHead
        trail={[course.outline.title]}
        path={courseHref(course.outline.slug)}
        description={course.outline.summary}
      />
      <SiteHeader />
      <section class={styles.hero} ref={setHero}>
        <div class={styles.heroInner}>
          <div class={styles.intro}>
            <LanguageTag language={course.outline.language} tone="hero" />
            <h1>{course.outline.title}</h1>
            <p class={styles.lede}>{course.outline.tagline}</p>
            <dl class={styles.stats}>
              <div>
                <dt>Level</dt>
                <dd class={styles.level}>{course.outline.level}</dd>
              </div>
              <div>
                <dt>Time</dt>
                <dd>{duration(course.outline.minutes)}</dd>
              </div>
              <div>
                <dt>Lessons</dt>
                <dd>{course.outline.lessons.length}</dd>
              </div>
              <div>
                <dt>Exercises</dt>
                <dd>{count().exercises > 0 ? count().exercises : "None"}</dd>
              </div>
            </dl>
            <For each={credits(course.outline.authors)}>
              {(credit) => (
                <p class={styles.credit}>
                  {credit.role}{" "}
                  <For each={credit.people}>
                    {(person, at) => (
                      <>
                        {at() > 0 ? ", " : ""}
                        <Show when={person.url} fallback={person.name}>
                          {(url) => (
                            <a href={url()} rel="noopener">
                              {person.name}
                            </a>
                          )}
                        </Show>
                      </>
                    )}
                  </For>
                </p>
              )}
            </For>
            <Show when={course.progress && count().done > 0}>
              <div class={styles.progress}>
                <Track class={styles.heroTrack} percent={count().percent} />
                <span>
                  {count().done} of {count().total} done
                </span>
              </div>
            </Show>
            <div class={styles.actions}>
              <Show when={course.outline.lessons[0]}>
                {(first) => (
                  <Show
                    when={resume()}
                    fallback={
                      <a
                        class={styles.primary}
                        href={lessonHref(course.outline.slug, first().id)}
                      >
                        {complete() ? "Read it again" : "Start"}
                        <ArrowIcon />
                      </a>
                    }
                  >
                    {(place) => (
                      <a class={styles.primary} href={place().href}>
                        <span>
                          Resume: <Ticks text={place().title} />
                        </span>
                        <ArrowIcon />
                      </a>
                    )}
                  </Show>
                )}
              </Show>
              <Show
                when={complete() && course.progress}
                fallback={<span class={styles.note}>Free certificate</span>}
              >
                <a
                  class={styles.certificate}
                  href={certificateHref(course.outline.slug)}
                >
                  Get your certificate
                  <ArrowIcon />
                </a>
              </Show>
            </div>
          </div>
          <Show when={course.outline.art}>
            {(art) => (
              <div class={styles.object}>
                <img
                  src={artUrl(course.outline, art())}
                  alt=""
                  width="800"
                  height="800"
                />
              </div>
            )}
          </Show>
        </div>
      </section>
      <Show when={course.outline.lessons.length > 0}>
        <div class={styles.bar} data-away={away()} inert={!away()}>
          <div class={styles.barInner}>
            <strong>{course.outline.title}</strong>
            <Show when={course.progress && count().total > 0}>
              <span class={styles.pill}>
                {count().done} of {count().total}
                <Track class={styles.pillTrack} percent={count().percent} />
              </span>
            </Show>
            <a class={styles.barLink} href={barHref()}>
              {resume() ? "Continue" : complete() ? "Read again" : "Start"}
              <ArrowIcon />
            </a>
          </div>
        </div>
      </Show>
      <main class={["page", styles.home]}>
        <Show when={!course.progress && count().exercises > 0}>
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
          <section class={styles.units}>
            <h2>
              {sectioned()
                ? plural(course.outline.units.length, "unit")
                : "Lessons"}
            </h2>
            <div class={styles.unitList}>
              <For each={units(course.outline)}>
                {(unit) => (
                  <UnitCard
                    unit={unit}
                    head={sectioned()}
                    solved={solved()}
                    next={nextTask()}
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

function UnitCard(props: {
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
