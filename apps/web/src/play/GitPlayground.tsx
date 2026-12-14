import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import { render } from "@solidjs/web";
import {
  COMMAND_NAMES,
  headCommit,
  matches,
  run,
  scene,
  type Repo,
  type Scene,
} from "@learn/course/git";
import { CheckIcon } from "../components/Icons";
import { GitGraph } from "./GitGraph";
import type { Layout } from "./gitLayout";
import styles from "./GitPlayground.module.css";

const SHOWN_LINES = 4;

/** Replaces a `data-git` block's scene text with a live commit graph. */
export function mountGit(root: HTMLElement): () => void {
  const found = scene(root.querySelector("pre")?.textContent ?? "");
  root.textContent = "";
  return render(() => <GitPlayground scene={found} />, root);
}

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

function GitPlayground(props: { scene: Scene }) {
  const [states, setStates] = createSignal<Repo[]>(() => [props.scene.start]);
  const [lines, setLines] = createSignal<Line[]>([]);
  const [typed, setTyped] = createSignal<string[]>([]);
  const [recall, setRecall] = createSignal(0);
  const [graph, setGraph] = createSignal<HTMLElement>();
  const [drawn, setDrawn] = createSignal<Layout>();
  const repo = createMemo(() => states().at(-1)!);
  const reached = createMemo(() => {
    const goal = props.scene.goal;
    return goal ? matches(repo(), goal, props.scene.start) : false;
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
    setStates([props.scene.start]);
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
        <Show
          when={reached()}
          fallback={<span class={styles.where}>{where(repo())}</span>}
        >
          <span class={styles.reached}>
            <CheckIcon size={16} /> Goal reached
          </span>
        </Show>
        <div class={styles.actions}>
          <button
            type="button"
            class="button ghost"
            disabled={states().length < 2}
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
          role="region"
          aria-label="Commit graph"
        >
          <GitGraph
            repo={repo()}
            label="Your graph"
            motion
            onLayout={setDrawn}
          />
        </div>
        <Show when={props.scene.goal}>
          {(goal) => (
            <div class={styles.goal}>
              <p class={styles.caption}>Goal</p>
              <div class={styles.goalGraph}>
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
          spellcheck={false}
          aria-label="Git command"
          placeholder="git commit"
          onKeyDown={browse}
        />
      </form>
      <Show when={props.scene.hint || props.scene.solution}>
        <div class={styles.help}>
          <Show when={props.scene.hint}>
            <details>
              <summary>Hint</summary>
              <p>{props.scene.hint}</p>
            </details>
          </Show>
          <Show when={props.scene.solution}>
            <details>
              <summary>Solution</summary>
              <code>{props.scene.solution}</code>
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
