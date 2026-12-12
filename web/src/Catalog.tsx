import { For, Show } from "solid-js";
import type { Card } from "./course";
import { Command } from "./Copy";
import { INSTALL_COMMAND } from "./install";
import { catalog, words } from "./words";

const REPOSITORY = "https://github.com/risinghq/learn.rising.sh";
const UV = "https://docs.astral.sh/uv/";

/** The public home page: how to install the tool, then every course it runs. */
export function Catalog(props: { cards: Card[] }) {
  const first = () => props.cards[0]?.slug ?? "git";
  return (
    <div class="catalog">
      <header class="catalog-bar">
        <div class="catalog-wrap catalog-bar-inner">
          <a class="brand" href="/">
            rising
          </a>
          <span class="grow" />
          <a class="wide" href="#cursos">
            {catalog.courses}
          </a>
          <a href={REPOSITORY}>GitHub</a>
        </div>
      </header>
      <main>
        <div class="catalog-wrap catalog-hero">
          <div class="catalog-intro">
            <h1>{catalog.title}</h1>
            <p class="catalog-lead">
              {catalog.leadStart} <code>rising</code> {catalog.leadEnd}
            </p>
          </div>
          <section id="install" class="catalog-install">
            <h2>{catalog.steps}</h2>
            <ol>
              <li>
                <p>
                  <span class="catalog-n" aria-hidden="true">
                    1
                  </span>
                  <span>
                    {catalog.install} <a href={UV}>uv</a>.
                  </span>
                </p>
                <Command
                  text={INSTALL_COMMAND}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
              <li>
                <p>
                  <span class="catalog-n" aria-hidden="true">
                    2
                  </span>
                  <span>
                    {catalog.open} <span class="wide">{catalog.opens}</span>
                  </span>
                </p>
                <Command
                  text={`rising read ${first()}`}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
            </ol>
          </section>
        </div>
        <section id="cursos" class="catalog-wrap catalog-courses">
          <h2>{catalog.courses}</h2>
          <ul class="catalog-cards">
            <For each={props.cards}>
              {(card) => (
                <li>
                  <a class="catalog-card" href={`/${card.slug}/`}>
                    <span class="catalog-card-title" lang={card.lang}>
                      {card.title}
                      <span aria-hidden="true">→</span>
                    </span>
                    <span class="catalog-card-summary" lang={card.lang}>
                      {card.summary}
                    </span>
                    <span class="catalog-card-meta">
                      <span>
                        {card.lessons} {words.es.lessonsWord(card.lessons)} ·{" "}
                        {card.exercises}{" "}
                        {words.es.exercisesWord(card.exercises)}
                      </span>
                      <Show when={card.lang === "en"}>
                        <span class="catalog-chip">{catalog.english}</span>
                      </Show>
                    </span>
                  </a>
                </li>
              )}
            </For>
          </ul>
        </section>
      </main>
      <footer class="catalog-foot">
        <div class="catalog-wrap">{catalog.footer}</div>
      </footer>
    </div>
  );
}
