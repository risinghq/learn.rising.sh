import { createSignal, For, onSettled, Show } from "solid-js";
import type { Files, PythonReport } from "./protocol";
import { runPython, stopPython } from "./python";
import { PlayIcon } from "../components/Icons";
import styles from "./Playground.module.css";

const FILE = "main.py";

type Entry =
  | { kind: "text"; stream: "stdout" | "stderr" | "error"; text: string }
  | { kind: "figure"; src: string };

const stop = () => stopPython("Stopped.");

/** A Python playground's output. Python runs in a worker, only when the learner asks: on the
 * Run button or through the function `onReady` receives. */
export function PythonConsole(props: {
  files: Files;
  onReady: (run: () => void) => void;
  /** What the lesson says the program prints; it stays beside the learner's own output. */
  expected?: string;
}) {
  const [entries, setEntries] = createSignal<Entry[]>([]);
  const [status, setStatus] = createSignal<string>();
  const [ran, setRan] = createSignal(false);
  const [shortcut, setShortcut] = createSignal<string>();
  let runner: HTMLButtonElement | undefined;
  let stopper: HTMLButtonElement | undefined;

  const add = (entry: Entry) =>
    setEntries((all) => {
      const last = all.at(-1);
      if (
        entry.kind === "text" &&
        last?.kind === "text" &&
        last.stream === entry.stream
      ) {
        return [
          ...all.slice(0, -1),
          { ...last, text: `${last.text}\n${entry.text}` },
        ];
      }
      return [...all, entry];
    });

  const hear = (report: PythonReport) => {
    if (report.type === "status") setStatus(report.text);
    else if (report.type === "out")
      add({ kind: "text", stream: report.stream, text: report.text });
    else if (report.type === "figure") add({ kind: "figure", src: report.src });
    else {
      if (report.error)
        add({ kind: "text", stream: "error", text: report.error });
      // Stop goes away with the run, so the focus it had moves on first.
      if (stopper && document.activeElement === stopper) runner?.focus();
      setStatus(undefined);
    }
  };

  const run = () => {
    if (status()) return;
    setEntries([]);
    setRan(true);
    setStatus("Running…");
    runPython(props.files[FILE] ?? "", hear);
  };

  onSettled(() => {
    if (matchMedia("(pointer: fine)").matches)
      setShortcut(/Mac/.test(navigator.platform) ? "⌘ Enter" : "Ctrl Enter");
    props.onReady(run);
  });

  return (
    <>
      <div class={styles.bar}>
        <span class={styles.label} aria-live="polite">
          {status() ?? "Output"}
        </span>
        <div class={styles.actions}>
          <Show when={status()}>
            <button
              ref={(node) => (stopper = node)}
              type="button"
              class="button ghost"
              onClick={stop}
            >
              Stop
            </button>
          </Show>
          <button
            ref={(node) => (runner = node)}
            type="button"
            class={styles.run}
            aria-disabled={status() ? "true" : undefined}
            onClick={run}
            title={shortcut()}
          >
            <PlayIcon />
            Run
          </button>
        </div>
      </div>
      <div class={styles.panes}>
        <div
          class={styles.terminal}
          role="log"
          aria-label="Program output"
          tabindex="0"
        >
          <For
            each={entries()}
            fallback={
              <p class={styles.empty}>
                <Show
                  when={ran()}
                  fallback={`Press Run${shortcut() ? ` or ${shortcut()}` : ""} to run ${FILE}.`}
                >
                  <Show when={!status()}>The program printed nothing.</Show>
                </Show>
              </p>
            }
          >
            {(entry) =>
              entry.kind === "text" ? (
                <pre data-stream={entry.stream}>{entry.text}</pre>
              ) : (
                <img src={entry.src} alt="A figure the program drew" />
              )
            }
          </For>
        </div>
      </div>
      <Show when={props.expected}>
        {(text) => (
          <div
            class={styles.expected}
            role="group"
            aria-label="Expected output"
          >
            <p class={styles.expectedLabel}>Expected</p>
            <pre tabindex="0">{text()}</pre>
          </div>
        )}
      </Show>
    </>
  );
}
