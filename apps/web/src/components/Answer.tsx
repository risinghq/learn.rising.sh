import { createSignal, flush, For, onSettled, Show } from "solid-js";
import { isCloseTo } from "@learn/course/answer";
import { useCourse } from "../lib/course-context";
import { focusText } from "../lib/focus";
import { useShelf } from "../lib/shelf";
import styles from "./Answer.module.css";

/** An input that checks a number. `reference` is HTML. */
export function Checked(props: {
  reference: string;
  answer: number;
  absolute: number;
  relative: number;
}) {
  const [text, setText] = createSignal("");
  const [verdict, setVerdict] = createSignal<"right" | "wrong">();
  const [misses, setMisses] = createSignal(0);
  const submit = (event: Event) => {
    event.preventDefault();
    const hit = isCloseTo(text(), props.answer, {
      absolute: props.absolute,
      relative: props.relative,
    });
    setVerdict(hit ? "right" : "wrong");
    if (!hit) setMisses(misses() + 1);
  };
  return (
    <div class={styles.answer}>
      <form class={styles.row} onSubmit={submit}>
        <input
          class={styles.input}
          type="text"
          inputmode="decimal"
          autocomplete="off"
          aria-label="Your answer"
          placeholder="Your answer"
          value={text()}
          onInput={(event) => {
            setText(event.currentTarget.value);
            setVerdict(undefined);
          }}
        />
        <button type="submit" class={styles.check} disabled={!text().trim()}>
          Check
        </button>
      </form>
      <div role="status">
        <Show when={verdict()}>
          {(state) => (
            <div class={styles.verdict} data-right={state() === "right"}>
              <strong>
                {state() === "right"
                  ? "Right."
                  : "Not quite. Check your reasoning and try again."}
              </strong>
              <Show when={state() === "right" || misses() >= 2}>
                <div class={styles.why} innerHTML={props.reference} />
              </Show>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}

/** A text box, then a rubric to tick against the reference answer. */
export function Written(props: {
  lesson: string;
  question: string;
  rubric: string[];
  reference: string;
}) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline);
  const saved = () => shelf.answers().get(props.question);
  const [draft, setDraft] = createSignal<string>();
  const text = () => draft() ?? saved()?.text ?? "";
  let early = "";
  onSettled(() => {
    if (early && early !== text()) setDraft(early);
  });
  const shown = () => draft() === undefined && saved() !== undefined;
  const ticks = () => saved()?.ticks ?? [];
  const persist = (next: number[]) =>
    shelf.saveAnswer(
      { lesson: props.lesson, question: props.question },
      { text: text(), ticks: next },
    );
  let area: HTMLTextAreaElement | undefined;
  let compared: HTMLElement | undefined;
  /** Each of the two buttons goes away when it is pressed, so the focus moves to what it opened. */
  const reveal = () => {
    persist(ticks());
    setDraft(undefined);
    flush();
    focusText(compared);
  };
  const edit = () => {
    setDraft(text());
    flush();
    area?.focus();
  };
  return (
    <div class={styles.answer}>
      <textarea
        // Hydration resets a textarea to `value` and drops what was typed before it.
        ref={(node) => {
          area = node;
          early = node.value;
        }}
        class={styles.area}
        rows="4"
        autocomplete="off"
        aria-label="Your answer"
        placeholder="Write your answer, then compare it with the reference."
        value={text()}
        readonly={shown()}
        onInput={(event) => setDraft(event.currentTarget.value)}
      />
      <Show
        when={shown()}
        fallback={
          <button
            type="button"
            class={styles.check}
            disabled={!text().trim()}
            onClick={reveal}
          >
            Compare
          </button>
        }
      >
        <div
          ref={(node) => (compared = node)}
          class={styles.verdict}
          role="group"
          aria-label="Reference answer"
        >
          <strong>Reference answer</strong>
          <div class={styles.why} innerHTML={props.reference} />
          <p class={styles.ask}>Tick each point your answer made:</p>
          <ul class={styles.rubric}>
            <For each={props.rubric}>
              {(point, index) => (
                <li>
                  <label class={styles.point}>
                    <input
                      type="checkbox"
                      checked={ticks().includes(index())}
                      onChange={(event) =>
                        persist(
                          event.currentTarget.checked
                            ? [...ticks(), index()]
                            : ticks().filter((tick) => tick !== index()),
                        )
                      }
                    />
                    <span innerHTML={point} />
                  </label>
                </li>
              )}
            </For>
          </ul>
          <button type="button" class={styles.again} onClick={edit}>
            Edit my answer
          </button>
        </div>
      </Show>
    </div>
  );
}
