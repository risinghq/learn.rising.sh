import { render } from "@solidjs/web";
import { type Component, For } from "solid-js";
import type { Storyboard } from "../storyboard.ts";
import { choreograph, crossfades, fadesOut } from "./motion.ts";
import styles from "./Stage.module.css";
import "./tokens.css";

declare global {
  interface Window {
    /** The renderer seeks the timeline named after the page's composition. */
    __timelines?: Record<string, gsap.core.Timeline>;
  }
}

type Timing = Pick<Storyboard, "seconds" | "scenes">;

function Stage(props: { board: Timing; scenes: Component[] }) {
  const motion = (index: number) => {
    const { starts, ends } = props.board.scenes[index];
    return [
      ...(index > 0 ? [crossfades(starts)] : []),
      ...(ends === undefined ? [] : [fadesOut(ends)]),
    ];
  };

  return (
    <div class={styles.stage}>
      <For each={props.scenes}>
        {(Scene, index) => (
          <div class={styles.scene} ref={motion(index())}>
            <Scene />
          </div>
        )}
      </For>
    </div>
  );
}

/** Mount the scenes in storyboard order and hand their timeline to the renderer. */
export function play(board: Timing, scenes: Component[]) {
  const root = document.querySelector("#root");
  if (!root) throw new Error("the page has no #root");
  if (scenes.length !== board.scenes.length) {
    throw new Error(
      `the storyboard has ${board.scenes.length} scenes, the video ${scenes.length}`,
    );
  }

  render(() => <Stage board={board} scenes={scenes} />, root);

  // oxlint-disable-next-line no-underscore-dangle -- the renderer's name
  window.__timelines = { main: choreograph(board.seconds) };
}
