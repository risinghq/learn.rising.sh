import { For, Show, createSignal } from "solid-js";
import type { Exercise as Data } from "./course";
import { Command } from "./Copy";
import { INSTALL_URL } from "./install";
import { Html } from "./Reading";
import { useReader } from "./reader";

/**
 * The exercise card: how to get its files, how to check it, and its state. The state shows only
 * on the learner's machine; the public copy says how to install rising instead.
 */
export function Exercise(props: { exercise: Data }) {
  const reader = useReader();
  const words = () => reader.words;
  const solved = () => !!reader.progress?.solved().has(props.exercise.name);
  const short = () => props.exercise.name.replace(`${props.exercise.id}-`, "");
  return (
    <aside class={{ "ex-card": true, "is-solved": solved() }}>
      <div class="ex-head">
        <span class="ex-title">{words().exercise(props.exercise.id)}</span>
        <span class="ex-name">{short()}</span>
        <span class="grow" />
        <Show when={reader.progress}>
          <Show
            when={solved()}
            fallback={
              <span class="ex-state">
                <span class="mark mark--ex" aria-hidden="true" />
                <span class="wide">{words().notStarted}</span>
              </span>
            }
          >
            <span class="ex-badge">
              <span class="mark mark--ok" aria-hidden="true" />
              {words().solved}
            </span>
          </Show>
        </Show>
      </div>
      <div class="ex-body">
        <ol class="ex-steps">
          <li>
            <p class="ex-step">
              <span class="n">1</span>
              {words().getExercise}
            </p>
            <Command
              text={`rising pull ${reader.course.slug}/${props.exercise.id}\ncd ${props.exercise.name}`}
              copy={words().copy}
              copied={words().copied}
            />
          </li>
          <li>
            <p class="ex-step">
              <span class="n">2</span>
              {words().check}
            </p>
            <Command
              text="rising test"
              copy={words().copy}
              copied={words().copied}
            />
            <p class="ex-help">{words().checkHelp}</p>
          </li>
        </ol>
      </div>
      <Show
        when={reader.progress}
        fallback={
          <p class="ex-foot">
            {words().readOnly} <code>rising read {reader.course.slug}</code>.{" "}
            <a href={INSTALL_URL}>{words().install}</a>
          </p>
        }
      >
        <Show
          when={solved()}
          fallback={<p class="ex-foot wide">{words().turnsGreen}</p>}
        >
          <p class="ex-foot is-ok" role="status">
            {words().solvedNext}
          </p>
        </Show>
      </Show>
    </aside>
  );
}

/** The exercise's hints, revealed one at a time. */
export function Hints(props: { exercise: Data }) {
  const reader = useReader();
  const words = () => reader.words;
  // Keyed by exercise name so moving to another exercise starts with its hints hidden.
  const [shown, setShown] = createSignal({ name: "", n: 0 });
  const count = () => (shown().name === props.exercise.name ? shown().n : 0);
  const revealed = () => props.exercise.hints.slice(0, count());
  return (
    <section class="hints">
      <div class="hints-bar">
        <span>{words().hintsLead(props.exercise.hints.length)}</span>
        <Show when={count() < props.exercise.hints.length}>
          <button
            type="button"
            class="hints-btn"
            onClick={() =>
              setShown({ name: props.exercise.name, n: count() + 1 })
            }
          >
            {words().showHint(count() + 1)}
          </button>
        </Show>
      </div>
      <For each={revealed()}>
        {(hint) => (
          <div class="hint">
            <Html html={hint} />
          </div>
        )}
      </For>
    </section>
  );
}
