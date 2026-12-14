import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
} from "solid-js";
import { render } from "@solidjs/web";
import { CheckIcon } from "../components/Icons";
import type { Editor } from "./editor";
import {
  RUNNER,
  type Files,
  type Level,
  type Report,
  type Request,
} from "./protocol";
import { forgetShared, opening, save, shareUrl } from "./saved";
import styles from "./Playground.module.css";

const RUN_DELAY_MS = 500;
const SHOWN_MS = 1500;
const SPLIT_STEP = 5;

const FRAME = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:16px;font:16px/1.5 system-ui,sans-serif}</style><script src="${RUNNER}"></script></head><body><div id="root"></div></body></html>`;

type Entry = { level: Level; text: string };
type Output = "result" | "console";

/** Replaces a `data-playground` block's static files with a live playground. */
export function mountPlayground(root: HTMLElement, index: number): () => void {
  const original: Files = Object.fromEntries(
    [...root.querySelectorAll<HTMLElement>("pre[data-file]")].map((pre) => [
      pre.dataset.file!,
      pre.textContent ?? "",
    ]),
  );
  let dispose: (() => void) | undefined;
  let gone = false;
  void opening(index, original).then((start) => {
    if (gone) return;
    root.textContent = "";
    dispose = render(
      () => <Playground index={index} original={original} start={start} />,
      root,
    );
  });
  return () => {
    gone = true;
    dispose?.();
  };
}

function Playground(props: { index: number; original: Files; start: Files }) {
  const names = () => Object.keys(props.original);
  const fileTabs = createMemo(() =>
    names().map((name) => ({ name, label: name })),
  );
  const [files, setFiles] = createSignal<Files>(() => ({ ...props.start }));
  const [file, setFile] = createSignal(() => names()[0]!);
  const [output, setOutput] = createSignal<Output>("result");
  const [entries, setEntries] = createSignal<Entry[]>([]);
  const [split, setSplit] = createSignal(55);
  const [shared, setShared] = createSignal(false);
  const [editor, setEditor] = createSignal<Editor>();
  const [host, setHost] = createSignal<HTMLElement>();
  const [slot, setSlot] = createSignal<HTMLElement>();
  let frame: HTMLIFrameElement | undefined;
  let latest: Files = props.start;
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Each run gets a new iframe: a frame stuck in an endless loop never loads a new srcdoc, and removing it lets the browser end its process. */
  const run = () => {
    setEntries([]);
    const parent = slot();
    if (!parent) return;
    const next = document.createElement("iframe");
    next.className = styles.frame!;
    next.title = "Result";
    next.setAttribute("sandbox", "allow-scripts");
    next.srcdoc = FRAME;
    frame?.remove();
    parent.appendChild(next);
    frame = next;
  };

  const listen = (event: MessageEvent<Report>) => {
    if (event.source !== frame?.contentWindow) return;
    const report = event.data;
    if (report.type === "ready") {
      const request: Request = { type: "run", files: latest };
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
    return () => {
      removeEventListener("message", listen);
      clearTimeout(timer);
    };
  });

  onSettled(() => {
    let gone = false;
    let made: Editor | undefined;
    void import("./editor").then(({ createEditor }) => {
      const parent = host();
      if (gone || !parent) return;
      made = createEditor(parent, props.start, names()[0]!, (name, code) =>
        setFiles((all) => ({ ...all, [name]: code })),
      );
      setEditor(made);
    });
    return () => {
      gone = true;
      made?.destroy();
    };
  });

  createEffect(
    () => [editor(), file()] as const,
    ([view, name]) => view?.show(name),
  );

  createEffect(
    () => files(),
    (next) => {
      latest = next;
      save(props.original, next);
      forgetShared(props.index);
      clearTimeout(timer);
      timer = setTimeout(run, RUN_DELAY_MS);
    },
    { defer: true },
  );

  const reset = () => {
    editor()?.load(props.original);
    setFiles({ ...props.original });
  };

  const share = async () => {
    await navigator.clipboard.writeText(await shareUrl(props.index, latest));
    setShared(true);
    setTimeout(() => setShared(false), SHOWN_MS);
  };

  const errors = () => entries().filter((entry) => entry.level === "error");

  const resize = (event: PointerEvent) => {
    const body = (event.currentTarget as HTMLElement).parentElement!;
    const box = body.getBoundingClientRect();
    const move = (moved: PointerEvent) =>
      setSplit(
        Math.min(
          80,
          Math.max(20, ((moved.clientX - box.left) / box.width) * 100),
        ),
      );
    const stop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", stop);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop);
  };

  const nudge = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowLeft"
        ? -SPLIT_STEP
        : event.key === "ArrowRight"
          ? SPLIT_STEP
          : 0;
    if (!step) return;
    event.preventDefault();
    setSplit((value) => Math.min(80, Math.max(20, value + step)));
  };

  return (
    <div class={styles.playground} style={{ "--split": `${split()}%` }}>
      <div class={styles.bar}>
        <Tabs
          label="Files"
          items={fileTabs()}
          selected={file()}
          select={setFile}
        />
        <div class={styles.actions}>
          <button type="button" class="button ghost" onClick={reset}>
            Reset
          </button>
          <button type="button" class="button ghost" onClick={share}>
            <Show when={shared()} fallback="Share">
              <CheckIcon size={16} /> Link copied
            </Show>
          </button>
        </div>
      </div>
      <div class={styles.body}>
        <div class={styles.editor} ref={setHost}>
          <Show when={!editor()}>
            <pre class={styles.fallback}>{files()[file()]}</pre>
          </Show>
        </div>
        <div
          class={styles.divider}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize the editor"
          aria-valuenow={Math.round(split())}
          aria-valuemin={20}
          aria-valuemax={80}
          tabindex="0"
          onPointerDown={resize}
          onKeyDown={nudge}
        />
        <div class={styles.output}>
          <div class={styles.bar}>
            <Tabs
              label="Output"
              items={OUTPUTS}
              selected={output()}
              select={(name) => setOutput(name as Output)}
              badge={(name) =>
                name === "console" && entries().length
                  ? entries().length
                  : undefined
              }
            />
            <button type="button" class="button ghost" onClick={run}>
              Run again
            </button>
          </div>
          <div class={styles.panes}>
            <div
              ref={setSlot}
              class={styles.slot}
              hidden={output() !== "result"}
            />
            <Show when={output() === "result" && errors().length}>
              <p class={styles.error} role="alert">
                {errors().at(-1)?.text.split("\n")[0]}
              </p>
            </Show>
            <ol class={styles.console} hidden={output() !== "console"}>
              <For
                each={entries()}
                fallback={<li class={styles.empty}>Nothing logged yet.</li>}
              >
                {(entry) => <li data-level={entry.level}>{entry.text}</li>}
              </For>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

type Tab = { name: string; label: string };

const OUTPUTS: Tab[] = [
  { name: "result", label: "Result" },
  { name: "console", label: "Console" },
];

function Tabs(props: {
  label: string;
  items: Tab[];
  selected: string;
  select: (name: string) => void;
  badge?: (name: string) => number | undefined;
}) {
  const move = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const names = props.items.map((item) => item.name);
    const at = names.indexOf(props.selected);
    const next = names[(at + step + names.length) % names.length]!;
    props.select(next);
    const list = event.currentTarget as HTMLElement;
    list.querySelector<HTMLElement>(`[data-name="${next}"]`)?.focus();
  };
  return (
    <div
      class={styles.tabs}
      role="tablist"
      aria-label={props.label}
      onKeyDown={move}
    >
      <For each={props.items}>
        {(item) => (
          <button
            type="button"
            role="tab"
            data-name={item.name}
            aria-selected={props.selected === item.name ? "true" : "false"}
            tabindex={props.selected === item.name ? 0 : -1}
            onClick={() => props.select(item.name)}
          >
            {item.label}
            <Show when={props.badge?.(item.name)}>
              {(count) => <span class={styles.badge}>{count()}</span>}
            </Show>
          </button>
        )}
      </For>
    </div>
  );
}
