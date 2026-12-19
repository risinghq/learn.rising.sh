import { createSignal, For, Show } from "solid-js";
import { render, type JSX } from "@solidjs/web";
import { isCloseTo } from "@learn/course/answer";
import { readAnswers, saveAnswer } from "../lib/answers";
import styles from "./Answer.module.css";

type Common = { reference: string };
type Numeric = Common & { answer: number; absolute: number; relative: number };
type Rubric = Common & { rubric: string[]; key: string; slug: string };

/**
 * Replaces `<details data-kind="number" data-answer="9">` with an input that checks the
 * number, and `<details data-kind="written" data-id="q">` with a text box and a rubric the
 * learner ticks against the reference answer. The rubric is the details' `<ul>`; everything
 * else in it is the reference.
 */
export function mountAnswer(
  details: HTMLElement,
  slug: string,
): (() => void) | undefined {
  const kind = details.dataset.kind;
  const children = [...details.children].filter(
    (child) => child.tagName !== "SUMMARY",
  );
  const list = children.find((child) => child.tagName === "UL");
  const reference = children
    .filter((child) => child !== list)
    .map((child) => child.outerHTML)
    .join("");
  let view: () => JSX.Element;
  if (kind === "number") {
    const answer = Number(details.dataset.answer);
    if (!Number.isFinite(answer)) return;
    const config = {
      reference,
      answer,
      absolute: Number(details.dataset.abs ?? 0),
      relative: Number(details.dataset.rel ?? 0),
    };
    view = () => <Checked {...config} />;
  } else if (kind === "written" && details.dataset.id && list) {
    const lesson = location.pathname.split("/")[2] ?? "";
    const config = {
      reference,
      rubric: [...list.children].map((item) => item.innerHTML),
      key: `${lesson}/${details.dataset.id}`,
      slug,
    };
    view = () => <Written {...config} />;
  } else return;
  const root = document.createElement("div");
  details.parentNode?.insertBefore(root, details);
  details.hidden = true;
  const dispose = render(view, root);
  return () => {
    dispose();
    root.remove();
    details.hidden = false;
  };
}

function Checked(props: Numeric) {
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
      <Show when={verdict()}>
        {(state) => (
          <div
            class={styles.verdict}
            data-right={state() === "right"}
            role="status"
          >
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
  );
}

function Written(props: Rubric) {
  const earlier = () => readAnswers(props.slug)[props.key];
  const [text, setText] = createSignal(earlier()?.text ?? "");
  const [shown, setShown] = createSignal(earlier() !== undefined);
  const [ticks, setTicks] = createSignal(earlier()?.ticks ?? []);
  const persist = (next: number[]) => {
    setTicks(next);
    saveAnswer(props.slug, props.key, {
      text: text(),
      ticks: next,
      at: Date.now(),
    });
  };
  const reveal = () => {
    setShown(true);
    persist(ticks());
  };
  return (
    <div class={styles.answer}>
      <textarea
        class={styles.area}
        rows="4"
        aria-label="Your answer"
        placeholder="Write your answer, then compare it with the reference."
        value={text()}
        disabled={shown()}
        onInput={(event) => setText(event.currentTarget.value)}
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
        <div class={styles.verdict} role="status">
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
          <button
            type="button"
            class={styles.again}
            onClick={() => setShown(false)}
          >
            Edit my answer
          </button>
        </div>
      </Show>
    </div>
  );
}
