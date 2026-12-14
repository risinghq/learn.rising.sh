import { fileUrl } from "@learn/course/layout";
import { For, Show } from "solid-js";
import { courseHref, exerciseHref, type Card } from "../lib/course";
import type { Standing } from "../lib/progress";
import { GetStarted } from "./GetStarted";
import { ArrowIcon } from "./Icons";
import { LanguageTag } from "./LanguageTag";
import { Ticks } from "./Ticks";
import styles from "./Catalog.module.css";

type Started = { card: Card; standing: Standing };

export function Catalog(props: {
  cards: Card[];
  standings: Record<string, Standing> | null | undefined;
}) {
  const started = (): Started[] =>
    props.cards.flatMap((card) => {
      const standing = props.standings?.[card.slug];
      return standing && standing.done > 0 ? [{ card, standing }] : [];
    });
  const rest = () =>
    props.cards.filter((card) => !props.standings?.[card.slug]?.done);
  return (
    <main class={["page", styles.home]}>
      <Show
        when={started().length > 0}
        fallback={
          <>
            <div class={styles.head}>
              <h1>Free programming courses</h1>
              <p>
                Read the lessons here. Solve the exercises in your own terminal,
                with your own editor.
              </p>
            </div>
            <Show when={props.cards[0]}>
              {(card) => <GetStarted example={card().slug} />}
            </Show>
            <CourseGrid title="Courses" cards={props.cards} />
          </>
        }
      >
        <section class={styles.section}>
          <h1>Your courses</h1>
          <ul class={styles.progressGrid}>
            <For each={started()}>{(item) => <ProgressCard {...item} />}</For>
          </ul>
        </section>
        <Show when={rest().length > 0}>
          <CourseGrid title="More courses" cards={rest()} />
        </Show>
      </Show>
      <p class={styles.sister}>
        Preparing for a system design interview? Practise at{" "}
        <a href="https://lab.rising.sh/">lab.rising.sh</a>.
      </p>
    </main>
  );
}

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

function CourseGrid(props: { title: string; cards: Card[] }) {
  return (
    <section class={styles.section}>
      <h2>{props.title}</h2>
      <ul class={styles.courseGrid}>
        <For each={props.cards}>{(card) => <CourseCard card={card} />}</For>
      </ul>
    </section>
  );
}

function CourseCard(props: { card: Card }) {
  const counts = () =>
    props.card.exercises > 0
      ? `${plural(props.card.lessons, "lesson")} · ${plural(props.card.exercises, "exercise")}`
      : "Reading only, no exercises";
  return (
    <li>
      <a class={styles.card} href={courseHref(props.card.slug)}>
        <Show when={props.card.art}>
          {(art) => (
            <img
              class={styles.cardArt}
              src={fileUrl(
                props.card.slug,
                props.card.content,
                `art/${art()}.webp`,
              )}
              alt=""
              width="1600"
              height="900"
              loading="lazy"
            />
          )}
        </Show>
        <div class={styles.cardTitle}>
          <h3>{props.card.title}</h3>
          <LanguageTag language={props.card.language} />
        </div>
        <p>{props.card.tagline}</p>
        <span class={styles.cardMeta}>{counts()}</span>
      </a>
    </li>
  );
}

function ProgressCard(props: Started) {
  const href = () => {
    const next = props.standing.next;
    return next
      ? exerciseHref(props.card.slug, next.lesson, next.task)
      : courseHref(props.card.slug);
  };
  return (
    <li>
      <a class={[styles.card, styles.progressCard]} href={href()}>
        <div class={styles.cardTitle}>
          <h3>{props.card.title}</h3>
          <span class={styles.percent}>{props.standing.percent}%</span>
        </div>
        <div class={styles.progressBar}>
          <div class="track">
            <span style={{ width: `${props.standing.percent}%` }} />
          </div>
          <span class={styles.cardMeta}>
            {props.standing.done} of {plural(props.card.exercises, "exercise")}
          </span>
        </div>
        <div class={styles.progressNext}>
          <Show
            when={props.standing.next}
            fallback={<span>Every exercise solved</span>}
          >
            {(next) => (
              <span>
                Next:{" "}
                <strong>
                  <Ticks text={next().title} />
                </strong>
              </span>
            )}
          </Show>
          <ArrowIcon />
        </div>
      </a>
    </li>
  );
}
