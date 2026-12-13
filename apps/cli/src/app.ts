import { relative } from "node:path";
import { HOST } from "@learn/course/site";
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
import { text as read } from "./exercise";
import { solved } from "./progress";
import { summary } from "./result";
import { createSession, type Host, type Session } from "./session";

export type { Host } from "./session";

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

function footer(
  frame: Frame,
  { state }: Session,
  y: number,
  help: string,
): void {
  const line = state.busy || state.status;
  const style = state.busy ? frame.theme.info : frame.theme.warning;
  text(frame, 1, y, line || help, line ? style : frame.theme.muted);
}

function coursesView(frame: Frame, session: Session): void {
  const [top, body, bottom] = split(frame.rect, "rows", [1, -1, 1]);
  header(frame, top.y, "Courses", HOST);
  const items = (session.state.cards ?? []).map((card) => ({
    value: card.slug,
    label: `${card.title}  ·  ${card.exercises}`,
  }));
  Listbox.Root(
    frame,
    {
      id: "courses",
      label: "Courses",
      items,
      autoFocus: true,
      typeahead: false,
      spaceSelects: false,
      onValueChange: (slug) => void session.open(slug),
    },
    (root) =>
      Listbox.Content(root, { ...body, x: 1, columns: body.columns - 2 }),
  );
  footer(frame, session, bottom.y, "enter opens · q quits");
}

export function learn(from: string, host: Host) {
  const session = createSession(from, host);
  let markdown: ReturnType<typeof createMarkdown> | null = null;

  function taskLines(frame: Frame, course: Course, columns: number): Line[] {
    const { highlighted, hints, active, result } = session.state;
    markdown ??= createMarkdown(frame.styles, frame.theme);
    const plain = (
      line: string,
      input: StyleInput = frame.theme.muted,
    ): Line => [{ text: line, style: frame.styles.style(input) }];
    const exercise = course.exercises.find((each) => each.name === highlighted);
    if (!exercise) return [];
    const place = session.place(exercise.name);
    const lines: Line[] = [plain(exercise.unit), []];
    lines.push(
      ...markdown.lines(read(place, hints ? "hints" : "task"), columns),
    );
    if (active?.name !== exercise.name) return lines;
    const where = relative(from, place.target) || ".";
    const work = `Work in ${where}. Each change is checked again.`;
    lines.push([], plain(work, frame.theme.info), []);
    for (const line of result ? summary(result) : []) {
      const mark: StyleInput = line.startsWith("✓")
        ? frame.theme.success
        : line.startsWith("✗")
          ? frame.theme.destructive
          : {};
      lines.push(plain(line, mark));
    }
    return lines;
  }

  function courseView(frame: Frame, course: Course): void {
    const { highlighted, hints } = session.state;
    const [top, body, bottom] = split(frame.rect, "rows", [1, -1, 1]);
    const done = solved(course);
    const count = `${done.size} of ${names(course).length} solved.`;
    header(frame, top.y, course.title, count);
    const width = Math.min(40, Math.floor(body.columns / 3));
    const [left, right] = split(body, "columns", [width, -1], 2);
    const items = course.exercises.map((exercise) => ({
      value: exercise.name,
      label: `${done.has(exercise.name) ? "✓" : " "} ${exercise.title}`,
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
        onHighlight: (name) => session.highlight(name),
        onValueChange: (name) => void session.begin(name),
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
    footer(
      frame,
      session,
      bottom.y,
      "enter starts · h hints · tab moves · esc courses · q quits",
    );
  }

  function view(frame: Frame): void {
    const { opened } = session.state;
    if (opened) courseView(frame, opened.course);
    else coursesView(frame, session);
  }

  // `frame` keeps the signature runApp calls, which scriptc compiles without an adapter.
  function keys(key: Key, _frame: Frame): boolean {
    if (matchesShortcut(key, "q")) {
      host.stop();
      return true;
    }
    if (!session.state.opened) return false;
    if (matchesShortcut(key, "h")) {
      session.toggleHints();
      return true;
    }
    if (matchesShortcut(key, "escape")) {
      void session.back();
      return true;
    }
    return false;
  }

  return { view, keys, start: session.start, tick: session.tick };
}
