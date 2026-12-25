import { For, Show, createEffect, createMemo, createSignal } from "solid-js";
import { GetStarted } from "../../components/GetStarted";
import { ArrowIcon } from "../../components/Icons";
import { IntroVideo } from "../../components/IntroVideo";
import { LanguageTag } from "../../components/LanguageTag";
import { PageHead } from "../../components/PageHead";
import { SiteHeader } from "../../components/SiteHeader";
import { Ticks } from "../../components/Ticks";
import { Track } from "../../components/Track";
import { UnitCard } from "../../components/UnitCard";
import type { Bookmark } from "../../lib/saved";
import { useShelf } from "../../lib/shelf";
import {
  artUrl,
  courseHref,
  exerciseHref,
  lesson,
  lessonHref,
  units,
  type Outline,
  credits,
} from "../../lib/course";
import { certificateHref } from "../../lib/certificate";
import { useCourse } from "../../lib/course-context";
import { plural } from "../../lib/plural";
import { nextUnsolved, tally } from "../../lib/progress";
import styles from "./index.module.css";

function duration(minutes: number): string {
  if (minutes < 90)
    return `${Math.max(5, Math.round(minutes / 5) * 5)} minutes`;
  return `About ${Math.round(minutes / 60)} hours`;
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
  const shelf = useShelf(() => course.outline);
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
      <main id="main">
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
                <Show when={course.outline.video}>
                  {(folder) => (
                    <IntroVideo
                      slug={course.outline.slug}
                      title={course.outline.title}
                      folder={folder()}
                    />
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
        <div class={["page", styles.home]}>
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
        </div>
      </main>
    </>
  );
}
