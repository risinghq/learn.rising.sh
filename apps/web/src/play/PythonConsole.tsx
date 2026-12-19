import { createEffect, createSignal, For, Show } from "solid-js";
import type { Files, PythonReport } from "./protocol";
import { runPython, stopPython } from "./python";
import { PlayIcon } from "../components/Icons";
import styles from "./Playground.module.css";

const FILE = "main.py";

type Entry =
  | { kind: "text"; stream: "stdout" | "stderr" | "error"; text: string }
  | { kind: "figure"; src: string };

const stop = () => stopPython("Stopped.");

const shortcut = () =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ Enter" : "Ctrl Enter";

/** A Python playground's output. Python runs in a worker, only when the learner asks: on the
 * Run button or on each `runs` tick. */
export function PythonConsole(props: {
  files: Files;
  runs: number;
  /** What the lesson says the program prints; shown until the first run. */
  expected?: string;
}) {
  const [entries, setEntries] = createSignal<Entry[]>([]);
  const [status, setStatus] = createSignal<string>();
  const [ran, setRan] = createSignal(false);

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

  createEffect(() => props.runs, run, { defer: true });

  return (
    <>
      <div class={styles.bar}>
        <span class={styles.label} aria-live="polite">
          {status() ?? "Output"}
        </span>
        <Show
          when={status()}
          fallback={
            <button
              type="button"
              class={styles.run}
              onClick={run}
              title={shortcut()}
            >
              <PlayIcon />
              Run
            </button>
          }
        >
          <button type="button" class="button ghost" onClick={stop}>
            Stop
          </button>
        </Show>
      </div>
      <div class={styles.panes}>
        <div class={styles.terminal}>
          <For
            each={entries()}
            fallback={
              <Show
                when={!ran() && props.expected}
                fallback={
                  <p class={styles.empty}>
                    <Show
                      when={ran()}
                      fallback={`Press Run or ${shortcut()} to run ${FILE}.`}
                    >
                      <Show when={!status()}>The program printed nothing.</Show>
                    </Show>
                  </p>
                }
              >
                {(text) => (
                  <>
                    <p class={styles.empty}>
                      Expected output. Press Run or {shortcut()} to see yours.
                    </p>
                    <pre data-stream="expected">{text()}</pre>
                  </>
                )}
              </Show>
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
    </>
  );
}
