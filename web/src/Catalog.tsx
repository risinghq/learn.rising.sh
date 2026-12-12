import { For, Show } from "solid-js";
import type { Card } from "./course";
import { Command } from "./Copy";
import { GitHubIcon } from "./Icons";
import { INSTALL_COMMAND } from "./install";
import { ThemeButton } from "./Parts";
import { catalog } from "./words";

const REPOSITORY = "https://github.com/risinghq/learn.rising.sh";
const UV = "https://docs.astral.sh/uv/";
const UV_COMMAND = "curl -LsSf https://astral.sh/uv/install.sh | sh";

/** The public home page: how to install the tool, then every course it runs. */
export function Catalog(props: { cards: Card[] }) {
  const first = () => props.cards[0]?.slug ?? "qiskit";
  return (
    <div class="frame catalog">
      <div class="wrap">
        <header class="wrap-top">
          <a class="brand" href="/">
            rising
          </a>
          <span class="grow" />
          <a
            class="top-link icon-btn quiet"
            href={REPOSITORY}
            aria-label="GitHub"
          >
            <GitHubIcon />
          </a>
          <ThemeButton label={catalog.theme} />
        </header>
        <section class="hero">
          <div>
            <h1>{catalog.title}</h1>
            <p class="lead">
              {catalog.leadBefore} <code>rising</code> {catalog.leadAfter}
            </p>
          </div>
          <section class="install" id="install">
            <h2>{catalog.installTitle}</h2>
            <ol>
              <li>
                <p class="install-step">
                  <span class="step-num" aria-hidden="true">
                    1
                  </span>
                  <span>
                    {catalog.uvBefore} <a href={UV}>uv</a>
                    {catalog.uvAfter}
                  </span>
                </p>
                <Command
                  lines={[UV_COMMAND]}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
              <li>
                <p class="install-step">
                  <span class="step-num" aria-hidden="true">
                    2
                  </span>
                  <span>{catalog.risingStep}</span>
                </p>
                <Command
                  lines={[INSTALL_COMMAND]}
                  copy={catalog.copy}
                  copied={catalog.copied}
                />
              </li>
            </ol>
            <p class="install-after">
              {catalog.afterBefore} <code>rising read {first()}</code>{" "}
              {catalog.afterAfter}
            </p>
          </section>
        </section>
        <section class="courses" id="cursos">
          <h2>{catalog.courses}</h2>
          <p class="courses-lead">{catalog.coursesLead}</p>
          <ul class="course-cards">
            <For each={props.cards}>
              {(card) => (
                <li>
                  <a
                    class="course-card"
                    href={`/${card.slug}/`}
                    lang={card.lang}
                  >
                    <span class="course-card-title">{card.title}</span>
                    <span class="course-card-summary">{card.summary}</span>
                    <span class="course-card-meta">
                      <span>
                        {catalog.lessons(card.lessons)} ·{" "}
                        {catalog.exercises(card.exercises)}
                      </span>
                      <Show when={card.lang === "en"}>
                        <span class="pill" lang="es">
                          {catalog.english}
                        </span>
                      </Show>
                    </span>
                  </a>
                </li>
              )}
            </For>
          </ul>
        </section>
        <footer class="foot">
          <div>{catalog.footer}</div>
        </footer>
      </div>
    </div>
  );
}
