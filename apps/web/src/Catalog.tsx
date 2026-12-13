import { For, Show } from "solid-js";
import type { Card } from "./course";
import { Command } from "./Copy";
import { ArrowIcon } from "./Icons";
import { INSTALL_COMMAND } from "./install";
import { GoButton, ThemeButton } from "./Parts";

const REPOSITORY = "https://github.com/risinghq/learn.rising.sh";

/** The public home page: one card per course, and beside them how to install rising. */
export function Catalog(props: { cards: Card[] }) {
  const first = () => props.cards[0]?.slug ?? "qiskit";
  return (
    <div class="dash">
      <header class="dash-top">
        <a class="brand" href="/">
          rising
        </a>
        <span class="grow" />
        <ThemeButton />
      </header>
      <div class="dash-grid">
        <section>
          <h2 class="dash-title">Courses</h2>
          <ul class="course-grid">
            <For each={props.cards}>{(card) => <CourseCard card={card} />}</For>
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
            <p>
              Then list a course's exercises with{" "}
              <code>rising list {first()}</code> and pull each one with rising
              pull.
            </p>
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

function CourseCard(props: { card: Card }) {
  return (
    <li class="course-card">
      <div class="course-card-body">
        <h3>
          <a href={`/${props.card.slug}/`}>{props.card.title}</a>
        </h3>
        <p>{props.card.tagline}</p>
        <Show when={props.card.first}>
          {(first) => (
            <GoButton
              href={`/${props.card.slug}/${first().id}`}
              label="Start with"
            >
              {first().title}
            </GoButton>
          )}
        </Show>
      </div>
      <p class="course-card-foot">
        {count(props.card.lessons, "lesson")} ·{" "}
        {count(props.card.exercises, "exercise")}
      </p>
    </li>
  );
}
