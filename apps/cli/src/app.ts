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
import { solved, solvedCount } from "./progress";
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

const STATUS_ROWS = 6;

/** The status cut at newlines and at the width: a checker failure runs over several lines. */
function statusLines({ state }: Session, columns: number): string[] {
  const width = Math.max(1, columns - 2);
  const lines = (state.busy || state.status).split("\n").flatMap((line) => {
    const rows = Math.ceil(line.length / width) || 1;
    return Array.from({ length: rows }, (_, i) =>
      line.slice(i * width, (i + 1) * width),
    );
  });
  return lines.slice(0, STATUS_ROWS);
}

function footer(
  frame: Frame,
  { state }: Session,
  lines: string[],
  y: number,
  help: string,
): void {
  const style = state.busy ? frame.theme.info : frame.theme.warning;
  if (lines.length === 0) text(frame, 1, y, help, frame.theme.muted);
  lines.forEach((line, i) => text(frame, 1, y + i, line, style));
}

function progress(slug: string, total: number): string {
  const done = solvedCount(slug);
  return done > 0 ? `${done} of ${total} solved` : `${total} exercises`;
}

function coursesView(frame: Frame, session: Session): void {
  const lines = statusLines(session, frame.rect.columns);
  const [top, body, bottom] = split(frame.rect, "rows", [
    1,
    -1,
    Math.max(1, lines.length),
  ]);
  header(frame, top.y, "Courses", HOST);
  const items = (session.state.cards ?? []).map((card) => ({
    value: card.slug,
    label: `${card.title}  ·  ${progress(card.slug, card.exercises)}`,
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
  footer(frame, session, lines, bottom.y, "enter opens · q quits");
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
    const status = statusLines(session, frame.rect.columns);
    const [top, body, bottom] = split(frame.rect, "rows", [
      1,
      -1,
      Math.max(1, status.length),
    ]);
    const done = solved(course);
    const count = `${done.size} of ${names(course).length} solved.`;
    header(frame, top.y, course.title, count);
    const narrow = body.columns < 60;
    const width = narrow
      ? body.columns
      : Math.min(44, Math.floor(body.columns * 0.4));
    const [left, right] = split(
      body,
      "columns",
      [width, narrow ? 0 : -1],
      narrow ? 0 : 2,
    );
    const mark = (name: string) =>
      done.has(name) ? "✓" : session.state.active?.name === name ? "›" : " ";
    const items = course.exercises.map((exercise) => ({
      value: exercise.name,
      label: `${mark(exercise.name)} ${exercise.title}`,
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
        value: "",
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
    const lines = narrow ? [] : taskLines(frame, course, room.columns - 2);
    if (!narrow)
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
      status,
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
