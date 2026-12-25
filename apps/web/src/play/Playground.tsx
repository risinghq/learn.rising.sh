import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  flush,
  For,
  onSettled,
  Show,
} from "solid-js";
import type { PlaygroundKind } from "@learn/course/playground";
import { CheckIcon } from "../components/Icons";
import type { Editor } from "./editor";
import { Preview } from "./Preview";
import type { Files } from "./protocol";
import { PythonConsole } from "./PythonConsole";
import { forgetShared, opening, save, shareUrl } from "./saved";
import { tabId, Tabs } from "./Tabs";
import styles from "./Playground.module.css";

const SHOWN_MS = 1500;
const SPLIT_STEP = 5;

/** The server draws it at its final size with the lesson's code as plain text; the learner's
 * edits and the editor then fill the same boxes. `index` is the playground's place in its
 * section, which a shared link names. */
export function Playground(props: {
  kind: PlaygroundKind;
  index: number;
  original: Files;
  expected?: string;
}) {
  const tabs = createUniqueId();
  const panel = `${tabs}-panel`;
  const names = () => Object.keys(props.original);
  const fileTabs = createMemo(() =>
    names().map((name) => ({ name, label: name })),
  );
  const [files, setFiles] = createSignal<Files>(() => ({ ...props.original }));
  const [file, setFile] = createSignal(() => names()[0]!);
  const [split, setSplit] = createSignal(55);
  const [shared, setShared] = createSignal(false);
  const [editor, setEditor] = createSignal<Editor>();
  const [host, setHost] = createSignal<HTMLElement>();
  let run: (() => void) | undefined;
  const setRun = (next: () => void) => {
    run = next;
  };

  const edit = (next: Files) => {
    setFiles(next);
    save(props.original, next);
    forgetShared(props.index);
  };

  onSettled(() => {
    let gone = false;
    let made: Editor | undefined;
    const mount = async () => {
      const opened = await opening(props.index, props.original);
      if (gone) return;
      setFiles(opened);
      flush();
      const { createEditor } = await import("./editor");
      const parent = host();
      if (gone || !parent) return;
      made = createEditor(
        parent,
        files(),
        file(),
        (name, code) => edit({ ...files(), [name]: code }),
        () => run?.(),
      );
      setEditor(made);
    };
    void mount();
    return () => {
      gone = true;
      made?.destroy();
    };
  });

  createEffect(
    () => [editor(), file()] as const,
    ([view, name]) => view?.show(name),
  );

  const reset = () => {
    editor()?.load(props.original);
    edit({ ...props.original });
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
          id={tabs}
          label="Files"
          items={fileTabs()}
          selected={file()}
          select={setFile}
          panel={() => panel}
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
          <span class="visually-hidden" role="status">
            {shared() ? "Link copied" : ""}
          </span>
        </div>
      </div>
      <div class={styles.body}>
        <div
          class={styles.editor}
          id={panel}
          role="tabpanel"
          aria-labelledby={tabId(tabs, file())}
          ref={setHost}
        >
          <Show when={!editor()}>
            <For each={names()}>
              {(name) => (
                <pre
                  class={styles.fallback}
                  tabindex="0"
                  hidden={name !== file()}
                >
                  {files()[name]}
                </pre>
              )}
            </For>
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
            fallback={<Preview files={files()} onReady={setRun} />}
          >
            <PythonConsole
              files={files()}
              onReady={setRun}
              expected={props.expected}
            />
          </Show>
        </div>
      </div>
    </div>
  );
}
