/** The runner script the preview frame loads; `mise run build:play` writes it into public. */
export const RUNNER = "/play.js";

/** The Python worker script; `mise run build:play` writes it into public as well. */
export const PYTHON_RUNNER = "/python.js";

export type Files = Record<string, string>;

export type Level = "log" | "info" | "warn" | "error";

/** What the lesson page sends the frame, once the frame says it is ready. */
export type Request = { type: "run"; files: Files };

/** What the frame sends the lesson page. `ready` comes once per frame load, so each run starts
 * from a fresh document. */
export type Report =
  | { type: "ready" }
  | { type: "log"; level: Level; text: string }
  | { type: "error"; text: string };

/** What the page sends the Python worker. The worker runs one program at a time, in order. */
export type PythonRequest = { id: number; code: string };

/** What the Python worker sends back for run `id`. `done` comes last, with the trimmed
 * traceback when the program raised. */
export type PythonReport = { id: number } & (
  | { type: "status"; text: string }
  | { type: "out"; stream: "stdout" | "stderr"; text: string }
  | { type: "figure"; src: string }
  | { type: "done"; error?: string }
);
