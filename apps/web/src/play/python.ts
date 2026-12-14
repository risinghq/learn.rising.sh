import type { PythonReport } from "./protocol";

type Listener = (report: PythonReport) => void;

/** One worker serves every Python playground on the page, so Pyodide starts once. */
let worker: Worker | undefined;
let next = 0;
const listeners = new Map<number, Listener>();

function open(): Worker {
  const made = new Worker(new URL("./python.worker.ts", import.meta.url), {
    type: "module",
  });
  made.addEventListener("message", (event: MessageEvent<PythonReport>) => {
    const report = event.data;
    listeners.get(report.id)?.(report);
    if (report.type === "done") listeners.delete(report.id);
  });
  return made;
}

/** Runs `code` in the shared worker; `listen` hears every report up to and including `done`. */
export function runPython(code: string, listen: Listener): void {
  const id = ++next;
  listeners.set(id, listen);
  worker ??= open();
  worker.postMessage({ id, code }, []);
}

/** Ends the worker, which is the only way to stop a loop that never yields. Every pending run
 * finishes with `error`, and the next run starts Python again. */
export function stopPython(error: string): void {
  worker?.terminate();
  worker = undefined;
  for (const [id, listen] of listeners) listen({ id, type: "done", error });
  listeners.clear();
}
