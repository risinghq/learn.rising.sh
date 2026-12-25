import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import {
  COMMAND_NAMES,
  headCommit,
  matches,
  run,
  scene,
  type Repo,
} from "@learn/course/git";
import { Code } from "../components/Code";
import { CheckIcon } from "../components/Icons";
import { GitGraph } from "./GitGraph";
import type { Layout } from "./gitLayout";
import styles from "./GitPlayground.module.css";

const SHOWN_LINES = 4;

type Line = { command: string; reply?: string; failed?: boolean };

function where(repo: Repo): string {
  return "branch" in repo.head
    ? `On ${repo.head.branch}`
    : `HEAD detached at ${headCommit(repo)}`;
}

/** Keeps HEAD in view when the graph is wider than the sheet. */
function follow(box: HTMLElement, shown: Layout) {
  const head = shown.nodes.find((node) => node.head);
  if (!head) return;
  const right = box.scrollLeft + box.clientWidth;
  if (head.x > right - 96 || head.x < box.scrollLeft + 48)
    box.scrollTo({ left: head.x - box.clientWidth / 2, behavior: "smooth" });
}

/** A live commit graph. `scene` is the text of a scene. */
export function GitPlayground(props: { scene: string }) {
  const given = createMemo(() => scene(props.scene));
  const [states, setStates] = createSignal<Repo[]>(() => [given().start]);
  const [lines, setLines] = createSignal<Line[]>([]);
  const [typed, setTyped] = createSignal<string[]>([]);
  const [recall, setRecall] = createSignal(0);
  const [graph, setGraph] = createSignal<HTMLElement>();
  const [drawn, setDrawn] = createSignal<Layout>();
  const repo = createMemo(() => states().at(-1)!);
  const reached = createMemo(() => {
    const goal = given().goal;
    return goal ? matches(repo(), goal, given().start) : false;
  });

  const say = (line: Line) =>
    setLines((all) => [...all, line].slice(-SHOWN_LINES));

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const input = (event.currentTarget as HTMLFormElement).elements.namedItem(
      "command",
    ) as HTMLInputElement;
    const command = input.value.trim();
    if (!command) return;
    input.value = "";
    setTyped((all) => [...all, command]);
    setRecall(0);
    if (command === "undo") return undo();
    const result = run(repo(), command);
    if (!result.repo)
      return say({ command, reply: result.error, failed: true });
    setStates((all) => [...all, result.repo]);
    say({ command, reply: result.message });
  };

  const undo = () => {
    if (states().length < 2) return;
    setStates((all) => all.slice(0, -1));
    say({ command: "undo" });
  };

  const restart = () => {
    setStates([given().start]);
    setLines([]);
  };

  const browse = (event: KeyboardEvent) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const back = Math.min(
      typed().length,
      Math.max(0, recall() + (event.key === "ArrowUp" ? 1 : -1)),
    );
    setRecall(back);
    (event.currentTarget as HTMLInputElement).value =
      back === 0 ? "" : typed()[typed().length - back]!;
  };

  createEffect(
    () => ({ box: graph(), shown: drawn() }),
    ({ box, shown }) => {
      if (box && shown) follow(box, shown);
    },
  );

  return (
    <div class={styles.git}>
      <div class={styles.bar}>
        <div role="status">
          <Show
            when={reached()}
            fallback={<span class={styles.where}>{where(repo())}</span>}
          >
            <span class={styles.reached}>
              <CheckIcon size={16} /> Goal reached
            </span>
          </Show>
        </div>
        <div class={styles.actions}>
          <button
            type="button"
            class="button ghost"
            aria-disabled={states().length < 2 ? "true" : undefined}
            onClick={undo}
          >
            Undo
          </button>
          <button type="button" class="button ghost" onClick={restart}>
            Restart
          </button>
        </div>
      </div>
      <div class={styles.body}>
        <div
          class={styles.canvas}
          ref={setGraph}
          tabindex="0"
          role="group"
          aria-label="Commit graph"
        >
          <GitGraph
            repo={repo()}
            label="Your graph"
            motion
            onLayout={setDrawn}
          />
        </div>
        <Show when={given().goal}>
          {(goal) => (
            <div class={styles.goal}>
              <p class={styles.caption}>Goal</p>
              <div
                class={styles.goalGraph}
                tabindex="0"
                role="group"
                aria-label="Goal graph"
              >
                <GitGraph repo={goal()} label="Goal" />
              </div>
            </div>
          )}
        </Show>
      </div>
      <ol class={styles.log} aria-live="polite">
        <For each={lines()}>
          {(line) => (
            <li data-failed={line.failed || undefined}>
              <span class={styles.typed}>$ {line.command}</span>
              <Show when={line.reply}>
                <span class={styles.reply}>{line.reply}</span>
              </Show>
            </li>
          )}
        </For>
      </ol>
      <form class={styles.prompt} onSubmit={submit}>
        <span aria-hidden="true">$</span>
        <input
          name="command"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          aria-label="Git command"
          placeholder="git commit"
          onKeyDown={browse}
        />
      </form>
      <Show when={given().hint || given().solution}>
        <div class={styles.help}>
          <Show when={given().hint}>
            <details>
              <summary>Hint</summary>
              <p>{given().hint}</p>
            </details>
          </Show>
          <Show when={given().solution}>
            <details>
              <summary>Solution</summary>
              <Code text={given().solution!} />
            </details>
          </Show>
        </div>
      </Show>
      <p class={styles.commands}>
        Runs <code>git</code> {COMMAND_NAMES.join(", ")}. Join commands with{" "}
        <code>;</code>. Type <code>undo</code> to step back.
      </p>
    </div>
  );
}
