import { existsSync } from "node:fs";
import type { Card } from "@learn/course/types";
import { names } from "./course";
import { create, grade, type Place } from "./exercise";
import { Fail } from "./fail";
import { openCourse, placeIn, type Opened } from "./locate";
import { onNotice } from "./notice";
import { nextUnsolved } from "./progress";
import type { Result } from "./result";
import { catalog } from "./store";
import { snapshot } from "./watch";
import { around, exerciseAt } from "./workspace";

export type Host = {
  redraw: () => void;
  stop: () => void;
  /** An error that is not a Fail: the app stops and the caller rethrows it. */
  crash: (error: Error) => void;
};

/** `opened` null means the catalog is showing. `busy` wins over `status` on screen. */
export type State = {
  cards: Card[] | null;
  opened: Opened | null;
  highlighted: string;
  hints: boolean;
  active: Place | null;
  result: Result | null;
  busy: string;
  status: string;
};

export type Session = ReturnType<typeof createSession>;

export function createSession(from: string, host: Host) {
  const state: State = {
    cards: null,
    opened: null,
    highlighted: "",
    hints: false,
    active: null,
    result: null,
    busy: "",
    status: "",
  };
  let seenAfterGrade = "";

  onNotice((line) => {
    state.status = line;
    host.redraw();
  });

  /** A Fail goes to the status line. */
  async function act(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error) {
      if (error instanceof Fail) state.status = error.message;
      else
        host.crash(error instanceof Error ? error : new Error(String(error)));
    }
    state.busy = "";
    host.redraw();
  }

  function working(label: string): void {
    state.busy = label;
    host.redraw();
  }

  async function regrade(place: Place): Promise<void> {
    working("Checking…");
    const graded = await grade(place);
    // Taken after the grade, so what the grade itself writes does not count as a change.
    seenAfterGrade = snapshot(place.target);
    if (state.active === place) state.result = graded;
  }

  async function enter(name: string): Promise<void> {
    const place = placeIn(state.opened!, name);
    if (!existsSync(place.target)) {
      working(`Creating ${name}…`);
      await create(place);
    }
    state.active = place;
    state.result = null;
    state.status = "";
    await regrade(place);
  }

  async function show(slug: string, at?: string): Promise<void> {
    working("Loading…");
    const opened = await openCourse(slug, from);
    const all = names(opened.course);
    const known = at !== undefined && all.includes(at);
    Object.assign(state, {
      opened,
      active: null,
      result: null,
      status: "",
      hints: false,
      highlighted: known ? at : (nextUnsolved(opened.course) ?? all[0] ?? ""),
    });
    if (known && existsSync(placeIn(opened, at).target)) await enter(at);
  }

  async function catalogue(): Promise<void> {
    state.opened = null;
    state.active = null;
    if (state.cards) return;
    working("Loading…");
    state.cards = await catalog();
  }

  return {
    state: state as Readonly<State>,
    place: (name: string) => placeIn(state.opened!, name),
    start: () =>
      act(async () => {
        const workspace = around(from);
        if (!workspace) return catalogue();
        await show(workspace.course, exerciseAt(workspace, from));
      }),
    tick: async () => {
      const place = state.active;
      if (!place || state.busy || snapshot(place.target) === seenAfterGrade)
        return;
      await act(() => regrade(place));
    },
    open: (slug: string) => act(() => show(slug)),
    begin: (name: string) => act(() => enter(name)),
    back: () => act(catalogue),
    highlight: (name: string) => {
      state.highlighted = name;
      state.hints = false;
    },
    toggleHints: () => {
      state.hints = !state.hints;
    },
  };
}
