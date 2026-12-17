import {
  PYTHON_RUNNER,
  type PythonReport,
  type PythonRequest,
} from "./protocol";

type Listener = (report: PythonReport) => void;

/** One worker serves every Python playground on the page, so Pyodide starts once. */
let worker: Promise<Worker> | undefined;
let next = 0;
const listeners = new Map<number, Listener>();

function hear(event: MessageEvent<PythonReport>): void {
  const report = event.data;
  listeners.get(report.id)?.(report);
  if (report.type === "done") listeners.delete(report.id);
}

/** A worker started from a data URL gets an opaque origin of its own, so a program, even one
 * from a shared link, sends no cookies for this site and cannot read its answers. */
async function start(): Promise<Worker> {
  const reply = await fetch(PYTHON_RUNNER);
  if (!reply.ok) throw new Error(`Python did not load (${reply.status}).`);
  const source = encodeURIComponent(await reply.text());
  const made = new Worker(`data:text/javascript;charset=utf-8,${source}`, {
    type: "module",
  });
  made.addEventListener("message", hear);
  return made;
}

/** Runs `code` in the shared worker; `listen` hears every report up to and including `done`. */
export function runPython(code: string, listen: Listener): void {
  const id = ++next;
  listeners.set(id, listen);
  worker ??= start();
  const started = worker;
  const request: PythonRequest = { id, code };
  started.then(
    (python) => {
      if (worker === started) python.postMessage(request, []);
    },
    (failed: Error) => {
      if (worker === started) stopPython(failed.message);
    },
  );
}

/** Ends the worker, which is the only way to stop a loop that never yields. Every pending run
 * finishes with `error`, and the next run starts Python again. */
export function stopPython(error: string): void {
  worker?.then(
    (python) => python.terminate(),
    () => {},
  );
  worker = undefined;
  for (const [id, listen] of listeners) listen({ id, type: "done", error });
  listeners.clear();
}
