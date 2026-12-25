import {
  createEffect,
  createSignal,
  createUniqueId,
  For,
  onSettled,
  Show,
} from "solid-js";
import {
  RUNNER,
  type Files,
  type Level,
  type Report,
  type Request,
} from "./protocol";
import { tabId, Tabs, type Tab } from "./Tabs";
import { PlayIcon } from "../components/Icons";
import styles from "./Playground.module.css";

const RUN_DELAY_MS = 500;

const FRAME = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:16px;font:16px/1.5 system-ui,sans-serif}</style><script src="${RUNNER}"></script></head><body><div id="root"></div></body></html>`;

const OUTPUTS: Tab[] = [
  { name: "result", label: "Result" },
  { name: "console", label: "Console" },
];

type Entry = { level: Level; text: string };
type Output = "result" | "console";

/** A React playground's output: it renders the files in a sandboxed frame shortly after each
 * edit. `onReady` receives the function that renders them at once. */
export function Preview(props: {
  files: Files;
  onReady: (run: () => void) => void;
}) {
  const tabs = createUniqueId();
  const panel = (name: string) => `${tabId(tabs, name)}-panel`;
  const [output, setOutput] = createSignal<Output>("result");
  const [entries, setEntries] = createSignal<Entry[]>([]);
  let slot: HTMLElement | undefined;
  let frame: HTMLIFrameElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Each run gets a new iframe: a frame stuck in an endless loop never loads a new srcdoc, and removing it lets the browser end its process. */
  const run = () => {
    clearTimeout(timer);
    setEntries([]);
    if (!slot) return;
    const next = document.createElement("iframe");
    next.className = styles.frame!;
    next.title = "Result";
    next.setAttribute("sandbox", "allow-scripts");
    next.srcdoc = FRAME;
    frame?.remove();
    slot.appendChild(next);
    frame = next;
  };

  const listen = (event: MessageEvent<Report>) => {
    if (event.source !== frame?.contentWindow) return;
    const report = event.data;
    if (report.type === "ready") {
      const request: Request = { type: "run", files: props.files };
      frame.contentWindow?.postMessage(request, "*");
    } else if (report.type === "log") {
      setEntries((all) => [...all, { level: report.level, text: report.text }]);
    } else {
      setEntries((all) => [...all, { level: "error", text: report.text }]);
    }
  };

  onSettled(() => {
    addEventListener("message", listen);
    run();
    props.onReady(run);
    return () => {
      removeEventListener("message", listen);
      clearTimeout(timer);
    };
  });

  createEffect(
    () => props.files,
    () => {
      clearTimeout(timer);
      timer = setTimeout(run, RUN_DELAY_MS);
    },
    { defer: true },
  );

  const errors = () => entries().filter((entry) => entry.level === "error");

  return (
    <>
      <div class={styles.bar}>
        <Tabs
          id={tabs}
          label="Output"
          items={OUTPUTS}
          selected={output()}
          select={(name) => setOutput(name as Output)}
          panel={panel}
          badge={(name) =>
            name === "console" && entries().length
              ? {
                  count: entries().length,
                  unit: entries().length === 1 ? "message" : "messages",
                }
              : undefined
          }
        />
        <button type="button" class={styles.run} onClick={run}>
          <PlayIcon />
          Run again
        </button>
      </div>
      <div class={styles.panes}>
        <div
          ref={(node) => (slot = node)}
          class={styles.slot}
          id={panel("result")}
          role="tabpanel"
          aria-labelledby={tabId(tabs, "result")}
          hidden={output() !== "result"}
        />
        {/* Polite, because half-typed code fails on every pause. */}
        <div role="status">
          <Show when={output() === "result" && errors().length}>
            <p class={styles.error}>{errors().at(-1)?.text.split("\n")[0]}</p>
          </Show>
        </div>
        <div
          class={styles.console}
          id={panel("console")}
          role="tabpanel"
          aria-labelledby={tabId(tabs, "console")}
          tabindex="0"
          hidden={output() !== "console"}
        >
          <ol>
            <For
              each={entries()}
              fallback={<li class={styles.empty}>Nothing logged yet.</li>}
            >
              {(entry) => <li data-level={entry.level}>{entry.text}</li>}
            </For>
          </ol>
        </div>
      </div>
    </>
  );
}
