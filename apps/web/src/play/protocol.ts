/** The runner script the preview frame loads; `mise run build:play` writes it into public. */
export const RUNNER = "/play.js";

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
