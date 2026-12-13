import { REPOSITORY } from "@learn/course/site";
import { For, Match, Show, Switch } from "solid-js";
import { courseHref, exerciseHref, lessonHref, type Card } from "../lib/course";
import { INSTALL_COMMAND } from "../lib/install";
import type { Standing } from "../lib/progress";
import { Command } from "./Copy";
import { ArrowIcon } from "./Icons";
import { GoButton, Meter, SiteBar, Ticks } from "./Parts";

export function Catalog(props: {
  cards: Card[];
  standings: Record<string, Standing> | null | undefined;
}) {
  return (
    <div class="dash">
      <SiteBar />
      <div class="dash-grid">
        <section>
          <h2 class="dash-title">Courses</h2>
          <ul class="course-grid">
            <For each={props.cards}>
              {(card) => (
                <CourseCard
                  card={card}
                  standing={props.standings?.[card.slug]}
                />
              )}
            </For>
          </ul>
        </section>
        <aside class="dash-side">
          <section class="how" id="install">
            <h2 class="dash-title">How to start</h2>
            <p>
              You read the lessons here. You do the exercises on your machine
              with rising, our terminal tool.
            </p>
            <p>Install it with this command, which also updates it:</p>
            <Command lines={[INSTALL_COMMAND]} />
            <Show when={props.cards[0]}>
              {(card) => (
                <p>
                  Then list a course's exercises with{" "}
                  <code>rising list {card().slug}</code> and pull each one with
                  rising pull.
                </p>
              )}
            </Show>
          </section>
          <section>
            <h2 class="dash-title">Links</h2>
            <ul class="links">
              <li>
                <a href={REPOSITORY}>
                  Source on GitHub
                  <ArrowIcon />
                </a>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function count(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

function CourseCard(props: { card: Card; standing: Standing | undefined }) {
  const started = () => (props.standing?.done ?? 0) > 0;
  return (
    <li class="course-card">
      <div class="course-card-body">
        <h3>
          <a href={courseHref(props.card.slug)}>{props.card.title}</a>
        </h3>
        <p>{props.card.tagline}</p>
        <Switch>
          <Match when={started() && props.standing?.next}>
            {(next) => (
              <GoButton
                href={exerciseHref(props.card.slug, next().lesson, next().task)}
                label="Continue with"
              >
                <Ticks text={next().title} />
              </GoButton>
            )}
          </Match>
          <Match when={props.card.first}>
            {(first) => (
              <GoButton
                href={lessonHref(props.card.slug, first().id)}
                label={started() ? "Read it again from" : "Start with"}
              >
                <Ticks text={first().title} />
              </GoButton>
            )}
          </Match>
        </Switch>
      </div>
      <div class="course-card-foot">
        <Show
          when={started() && props.standing}
          fallback={
            <p>
              {count(props.card.lessons, "lesson")} ·{" "}
              {count(props.card.exercises, "exercise")}
            </p>
          }
        >
          {(standing) => <Meter percent={standing().percent} layout="stack" />}
        </Show>
      </div>
    </li>
  );
}
