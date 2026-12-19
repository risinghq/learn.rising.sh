import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Show,
} from "solid-js";
import { render } from "@solidjs/web";
import type { PlaygroundKind } from "@learn/course/playground";
import { CheckIcon } from "../components/Icons";
import type { Editor } from "./editor";
import { Preview } from "./Preview";
import type { Files } from "./protocol";
import { PythonConsole } from "./PythonConsole";
import { forgetShared, opening, save, shareUrl } from "./saved";
import { Tabs } from "./Tabs";
import styles from "./Playground.module.css";

const SHOWN_MS = 1500;
const SPLIT_STEP = 5;

/** Replaces a `data-playground` block's static files with a live playground. */
export function mountPlayground(root: HTMLElement, index: number): () => void {
  const kind = root.dataset.playground as PlaygroundKind;
  const original: Files = Object.fromEntries(
    [...root.querySelectorAll<HTMLElement>("pre[data-file]")].map((pre) => [
      pre.dataset.file!,
      pre.textContent ?? "",
    ]),
  );
  const claim = claimedOutput(root);
  let dispose: (() => void) | undefined;
  let gone = false;
  void opening(index, original).then((start) => {
    if (gone) return;
    root.textContent = "";
    if (claim) claim.block.hidden = true;
    dispose = render(
      () => (
        <Playground
          kind={kind}
          index={index}
          original={original}
          start={start}
          expected={claim?.text}
        />
      ),
      root,
    );
  });
  return () => {
    gone = true;
    dispose?.();
    if (claim) claim.block.hidden = false;
  };
}

/** The `text` block a lesson puts right after a playground. It stays as static markup until
 * the playground mounts, then the output pane shows its text before the first run. */
function claimedOutput(root: HTMLElement) {
  const block = root.nextElementSibling;
  if (!(block instanceof HTMLElement) || block.dataset.code !== "plain")
    return undefined;
  return { block, text: block.querySelector("pre")?.textContent ?? "" };
}

function Playground(props: {
  kind: PlaygroundKind;
  index: number;
  original: Files;
  start: Files;
  expected?: string;
}) {
  const names = () => Object.keys(props.original);
  const fileTabs = createMemo(() =>
    names().map((name) => ({ name, label: name })),
  );
  const [files, setFiles] = createSignal<Files>(() => ({ ...props.start }));
  const [file, setFile] = createSignal(() => names()[0]!);
  const [runs, setRuns] = createSignal(0);
  const [split, setSplit] = createSignal(55);
  const [shared, setShared] = createSignal(false);
  const [editor, setEditor] = createSignal<Editor>();
  const [host, setHost] = createSignal<HTMLElement>();

  onSettled(() => {
    let gone = false;
    let made: Editor | undefined;
    void import("./editor").then(({ createEditor }) => {
      const parent = host();
      if (gone || !parent) return;
      made = createEditor(
        parent,
        props.start,
        names()[0]!,
        (name, code) => setFiles((all) => ({ ...all, [name]: code })),
        () => setRuns((count) => count + 1),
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
      save(props.original, next);
      forgetShared(props.index);
    },
    { defer: true },
  );

  const reset = () => {
    editor()?.load(props.original);
    setFiles({ ...props.original });
  };

  const share = async () => {
    await navigator.clipboard.writeText(await shareUrl(props.index, files()));
    setShared(true);
    setTimeout(() => setShared(false), SHOWN_MS);
  };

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
          <Show
            when={props.kind === "python"}
            fallback={<Preview files={files()} runs={runs()} />}
          >
            <PythonConsole
              files={files()}
              runs={runs()}
              expected={props.expected}
            />
          </Show>
        </div>
      </div>
    </div>
  );
}
