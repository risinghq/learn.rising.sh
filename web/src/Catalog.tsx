import { For, Show } from "solid-js";
import type { Card } from "./course";
import { Command } from "./Copy";
import { ArrowIcon } from "./Icons";
import { INSTALL_COMMAND } from "./install";
import { GoButton, ThemeButton } from "./Parts";
import { catalog } from "./words";

const REPOSITORY = "https://github.com/risinghq/learn.rising.sh";
const UV = "https://docs.astral.sh/uv/";
const UV_COMMAND = "curl -LsSf https://astral.sh/uv/install.sh | sh";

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
        <ThemeButton label={catalog.theme} />
      </header>
      <div class="dash-grid">
        <section>
          <h2 class="dash-title">{catalog.courses}</h2>
          <ul class="course-grid">
            <For each={props.cards}>{(card) => <CourseCard card={card} />}</For>
          </ul>
        </section>
        <aside class="dash-side">
          <section class="how" id="install">
            <h2 class="dash-title">{catalog.howTitle}</h2>
            <p>{catalog.howLead}</p>
            <ol>
              <li>
                <p>
                  {catalog.uvBefore} <a href={UV}>uv</a>
                  {catalog.uvAfter}
                </p>
                <Command
                  lines={[UV_COMMAND]}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
              <li>
                <p>{catalog.risingStep}</p>
                <Command
                  lines={[INSTALL_COMMAND]}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
            </ol>
            <p>
              {catalog.afterBefore} <code>rising read {first()}</code>{" "}
              {catalog.afterAfter}
            </p>
          </section>
          <section>
            <h2 class="dash-title">{catalog.linksTitle}</h2>
            <ul class="links">
              <li>
                <a href={REPOSITORY}>
                  {catalog.source}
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

function CourseCard(props: { card: Card }) {
  return (
    <li class="course-card" lang={props.card.lang}>
      <div class="course-card-body">
        <h3>
          <a href={`/${props.card.slug}/`}>{props.card.title}</a>
        </h3>
        <p>{props.card.tagline}</p>
        <Show when={props.card.first}>
          {(first) => (
            <GoButton
              href={`/${props.card.slug}/${first().id}`}
              label={catalog.start}
            >
              {first().title}
            </GoButton>
          )}
        </Show>
      </div>
      <p class="course-card-foot" lang="es">
        {catalog.lessons(props.card.lessons)} ·{" "}
        {catalog.exercises(props.card.exercises)}
        <Show when={props.card.lang === "en"}> · {catalog.english}</Show>
      </p>
    </li>
  );
}
