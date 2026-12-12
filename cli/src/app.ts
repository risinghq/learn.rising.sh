// `rising` with no verb, in a terminal: the courses, then one course's exercises beside the
// highlighted one's task. Enter on an exercise creates it and grades it, and the app grades it
// again each time its directory changes, so the learner works in another terminal and reads the
// result here. The verbs stay for scripts; both sit on the same core in exercise.ts.

import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import type { Card } from "@learn/course/types";
import {
  createMarkdown,
  drawLines,
  type Frame,
  type Key,
  type Line,
  Listbox,
  matchesShortcut,
  ScrollArea,
  split,
  type StyleInput,
  text,
} from "tui";
import { names, type Course } from "./course";
import { create, grade, text as read, type Place } from "./exercise";
import { Fail } from "./fail";
import { summary, type Result } from "./graders";
import { say, userLang, type Lang } from "./messages";
import { onNotice } from "./notice";
import { nextUnsolved, solved } from "./progress";
import { catalog, open } from "./store";
import { snapshot } from "./watch";
import {
  around,
  exerciseAt,
  placeFor,
  save,
  type Workspace,
} from "./workspace";

/** What the app needs from the terminal it runs in. */
export type Host = {
  redraw: () => void;
  stop: () => void;
  /** An error that is not a Fail: the app stops and the caller rethrows it. */
  crash: (error: Error) => void;
};

type Opened = { course: Course; workspace: Workspace };

function header(frame: Frame, y: number, left: string, right: string): void {
  text(frame, 1, y, left, frame.theme.heading);
  text(
    frame,
    frame.rect.columns - right.length - 1,
    y,
    right,
    frame.theme.muted,
  );
}

export function learn(from: string, host: Host) {
  let cards: Card[] | null = null;
  let opened: Opened | null = null;
  let highlighted = "";
  let hints = false;
  let active: Place | null = null;
  let result: Result | null = null;
  let busy = "";
  let status = "";
  // The active directory as the last grade left it.
  let seen = "";
  let markdown: ReturnType<typeof createMarkdown> | null = null;

  onNotice((line) => {
    status = line;
    host.redraw();
  });

  function lang(): Lang {
    return opened ? opened.course.lang : userLang();
  }

  /** Runs an action; a Fail goes to the status line. */
  async function act(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error) {
      if (error instanceof Fail) status = error.message;
      else
        host.crash(error instanceof Error ? error : new Error(String(error)));
    }
    busy = "";
    host.redraw();
  }

  function placeOf(name: string): Place {
    const { course, workspace } = opened!;
    return { course, name, target: join(workspace.root, name) };
  }

  async function regrade(place: Place): Promise<void> {
    busy = say(place.course.lang, "app_checking");
    host.redraw();
    const graded = await grade(place);
    // Taken after the grade, so what the grade itself writes does not count as a change.
    seen = snapshot(place.target);
    if (active === place) result = graded;
  }

  function begin(name: string): Promise<void> {
    return act(async () => {
      const { course, workspace } = opened!;
      if (workspace.revision !== course.revision) {
        workspace.revision = course.revision;
        save(workspace);
      }
      const place = placeOf(name);
      if (!existsSync(place.target)) {
        busy = say(course.lang, "app_creating", { name });
        host.redraw();
        await create(place);
      }
      active = place;
      result = null;
      status = "";
      await regrade(place);
    });
  }

  async function openCourse(slug: string, at?: string): Promise<void> {
    busy = say(lang(), "app_loading");
    host.redraw();
    const workspace = placeFor(slug, from);
    const course = await open(slug, workspace.revision || undefined);
    opened = { course, workspace };
    active = null;
    result = null;
    status = "";
    hints = false;
    const known = at !== undefined && names(course).includes(at);
    highlighted = known ? at : (nextUnsolved(course) ?? names(course)[0] ?? "");
    if (known && existsSync(placeOf(at).target)) await begin(at);
  }

  async function showCourses(): Promise<void> {
    opened = null;
    active = null;
    if (cards) return;
    busy = say(lang(), "app_loading");
    host.redraw();
    cards = await catalog();
  }

  /** Opens the course of the workspace `from` is in, else the catalog. */
  function start(): Promise<void> {
    return act(async () => {
      const workspace = around(from);
      if (!workspace) return showCourses();
      await openCourse(workspace.course, exerciseAt(workspace, from));
    });
  }

  /** Grades the active exercise again when its directory changed since the last grade. */
  async function tick(): Promise<void> {
    if (!active || busy || snapshot(active.target) === seen) return;
    const place = active;
    await act(() => regrade(place));
  }

  /** The work under way or the last message, else the keys this screen takes. */
  function footer(frame: Frame, y: number, help: string): void {
    const line = busy || status;
    const style = busy ? frame.theme.info : frame.theme.warning;
    text(frame, 1, y, line || help, line ? style : frame.theme.muted);
  }

  function coursesView(frame: Frame): void {
    const [top, body, bottom] = split(frame.rect, "rows", [1, -1, 1]);
    header(frame, top.y, say(lang(), "app_courses"), "learn.rising.sh");
    const items = (cards ?? []).map((card) => ({
      value: card.slug,
      label: `${card.title}  ·  ${card.exercises}`,
    }));
    Listbox.Root(
      frame,
      {
        id: "courses",
        label: say(lang(), "app_courses"),
        items,
        autoFocus: true,
        typeahead: false,
        spaceSelects: false,
        onValueChange: (slug) => void act(() => openCourse(slug)),
      },
      (root) =>
        Listbox.Content(root, { ...body, x: 1, columns: body.columns - 2 }),
    );
    footer(frame, bottom.y, say(lang(), "app_courses_keys"));
  }

  /** The highlighted exercise: its unit, its task or hints, and the result once it is active. */
  function taskLines(frame: Frame, course: Course, columns: number): Line[] {
    markdown ??= createMarkdown(frame.styles, frame.theme);
    const plain = (
      line: string,
      input: StyleInput = frame.theme.muted,
    ): Line => [{ text: line, style: frame.styles.style(input) }];
    const exercise = course.exercises.find((each) => each.name === highlighted);
    if (!exercise) return [];
    const place = placeOf(exercise.name);
    const lines: Line[] = [plain(exercise.unit), []];
    lines.push(
      ...markdown.lines(read(place, hints ? "hints.md" : "readme.md"), columns),
    );
    if (active?.name !== exercise.name) return lines;
    const where = relative(from, place.target) || ".";
    lines.push(
      [],
      plain(say(course.lang, "app_work", { where }), frame.theme.info),
      [],
    );
    for (const line of result ? summary(course, result) : []) {
      const mark: StyleInput = line.startsWith("✓")
        ? frame.theme.success
        : line.startsWith("✗")
          ? frame.theme.destructive
          : {};
      lines.push(plain(line, mark));
    }
    return lines;
  }

  function courseView(frame: Frame, { course }: Opened): void {
    const [top, body, bottom] = split(frame.rect, "rows", [1, -1, 1]);
    const done = solved(course);
    const count = say(course.lang, "count", {
      done: done.size,
      total: names(course).length,
    });
    header(frame, top.y, course.title, count);
    const width = Math.min(40, Math.floor(body.columns / 3));
    const [left, right] = split(body, "columns", [width, -1], 2);
    const items = course.exercises.map((exercise) => ({
      value: exercise.name,
      label: `${done.has(exercise.name) ? "✓" : " "} ${exercise.id.padEnd(4)} ${exercise.title}`,
    }));
    Listbox.Root(
      frame,
      {
        id: "exercises",
        label: course.title,
        items,
        autoFocus: true,
        typeahead: false,
        spaceSelects: false,
        highlighted,
        onHighlight: (name) => {
          highlighted = name;
          hints = false;
        },
        onValueChange: (name) => void begin(name),
      },
      (root) =>
        Listbox.Content(root, {
          ...left,
          x: left.x + 1,
          columns: left.columns - 1,
        }),
    );
    const room = { ...right, columns: Math.min(80, right.columns - 1) };
    const lines = taskLines(frame, course, room.columns - 2);
    ScrollArea.Root(
      frame,
      {
        id: `task-${highlighted}-${hints}`,
        label: highlighted,
        total: lines.length,
      },
      (root) =>
        ScrollArea.Viewport(root, room, (viewport) =>
          drawLines(frame, viewport.rect, lines, viewport.api.offset()),
        ),
    );
    footer(frame, bottom.y, say(course.lang, "app_course_keys"));
  }

  function view(frame: Frame): void {
    if (opened) courseView(frame, opened);
    else coursesView(frame);
  }

  // `frame` keeps the signature runApp calls, which scriptc compiles without an adapter.
  function keys(key: Key, _frame: Frame): boolean {
    if (matchesShortcut(key, "q")) {
      host.stop();
      return true;
    }
    if (!opened) return false;
    if (matchesShortcut(key, "h")) {
      hints = !hints;
      return true;
    }
    if (matchesShortcut(key, "escape")) {
      void act(showCourses);
      return true;
    }
    return false;
  }

  return { view, keys, start, tick };
}
