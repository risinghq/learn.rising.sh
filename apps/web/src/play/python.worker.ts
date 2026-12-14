import { PYODIDE_VERSION } from "@learn/course/playground";
import type { PyodideAPI } from "pyodide";
import type { PyProxy } from "pyodide/ffi";
import type { PythonReport, PythonRequest } from "./protocol";

const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const FILENAME = "main.py";

const FIGURES = `
import sys
figures = []
if "matplotlib.pyplot" in sys.modules:
    import base64, io, warnings
    import matplotlib.pyplot as plt
    for number in plt.get_fignums():
        buffer = io.BytesIO()
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", DeprecationWarning)
            plt.figure(number).savefig(buffer, format="png", dpi=110, bbox_inches="tight")
        figures.append("data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode())
    plt.close("all")
figures
`;

let current = 0;
let python: Promise<PyodideAPI> | undefined;
let queue = Promise.resolve();

const post = (report: PythonReport) => postMessage(report);

async function start(): Promise<PyodideAPI> {
  const { loadPyodide } = (await import(
    /* @vite-ignore */ `${INDEX_URL}pyodide.mjs`
  )) as typeof import("pyodide");
  const api = await loadPyodide({
    indexURL: INDEX_URL,
    env: { MPLBACKEND: "Agg" },
  });
  api.setStdout({
    batched: (text) =>
      post({ id: current, type: "out", stream: "stdout", text }),
  });
  api.setStderr({
    batched: (text) =>
      post({ id: current, type: "out", stream: "stderr", text }),
  });
  return api;
}

/** Drops Pyodide's own frames, so the traceback starts at the learner's code. */
function trim(message: string): string {
  const at = message.indexOf(`  File "${FILENAME}"`);
  if (at < 0) return message.trim();
  return `Traceback (most recent call last):\n${message.slice(at)}`.trim();
}

async function run({ id, code }: PythonRequest): Promise<void> {
  current = id;
  try {
    if (!python) post({ id, type: "status", text: "Starting Python…" });
    python ??= start();
    const api = await python;
    await api.loadPackagesFromImports(code, {
      messageCallback: (text) => {
        if (text.startsWith("Loading "))
          post({ id, type: "status", text: `${text}…` });
      },
    });
    post({ id, type: "status", text: "Running…" });
    const globals = api.toPy({}) as PyProxy;
    let error: string | undefined;
    try {
      await api.runPythonAsync(code, { globals, filename: FILENAME });
    } catch (raised) {
      error = trim(message(raised));
    } finally {
      globals.destroy();
    }
    const figures = api.runPython(FIGURES) as PyProxy;
    for (const src of figures.toJs() as string[])
      post({ id, type: "figure", src });
    figures.destroy();
    post({ id, type: "done", error });
  } catch (failed) {
    post({ id, type: "done", error: message(failed) });
  }
}

const message = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

addEventListener("message", (event: MessageEvent<PythonRequest>) => {
  queue = queue.then(() => run(event.data));
});
