import * as React from "react";
import * as ReactDOM from "react-dom";
import * as ReactDOMClient from "react-dom/client";
import * as JSXDevRuntime from "react/jsx-dev-runtime";
import * as JSXRuntime from "react/jsx-runtime";
import { transform } from "sucrase";
import type { Files, Level, Report, Request } from "./protocol";

const modules: Record<string, unknown> = {
  react: React,
  "react-dom": ReactDOM,
  "react-dom/client": ReactDOMClient,
  "react/jsx-runtime": JSXRuntime,
  "react/jsx-dev-runtime": JSXDevRuntime,
};

function report(message: Report): void {
  parent.postMessage(message, "*");
}

function require(name: string): unknown {
  if (name in modules) return modules[name];
  throw new Error(
    `A playground can import only react and react-dom, not "${name}".`,
  );
}

function show(value: unknown, seen = new WeakSet<object>()): string {
  if (typeof value === "string") return value;
  if (value instanceof Error)
    return value.stack ?? `${value.name}: ${value.message}`;
  if (typeof value === "function") return `ƒ ${value.name || "anonymous"}()`;
  if (typeof value !== "object" || value === null) return String(value);
  if (seen.has(value)) return "[Circular]";
  seen.add(value);
  if (Array.isArray(value))
    return `[${value.map((item) => quote(item, seen)).join(", ")}]`;
  if (value instanceof Node) return `<${value.nodeName.toLowerCase()}>`;
  const entries = Object.entries(value).map(
    ([key, item]) => `${key}: ${quote(item, seen)}`,
  );
  return `{${entries.join(", ")}}`;
}

function quote(value: unknown, seen: WeakSet<object>): string {
  return typeof value === "string" ? JSON.stringify(value) : show(value, seen);
}

for (const level of [
  "log",
  "info",
  "warn",
  "error",
] as const satisfies Level[]) {
  const original = console[level].bind(console);
  console[level] = (...args: unknown[]) => {
    original(...args);
    report({
      type: "log",
      level,
      text: args.map((arg) => show(arg)).join(" "),
    });
  };
}

addEventListener("error", (event) =>
  report({ type: "error", text: show(event.error ?? event.message) }),
);
addEventListener("unhandledrejection", (event: PromiseRejectionEvent) =>
  report({ type: "error", text: show(event.reason) }),
);

function run(files: Files): void {
  const css = files["styles.css"];
  if (css)
    document.head.appendChild(document.createElement("style")).textContent =
      css;
  const { code } = transform(files["App.jsx"] ?? "", {
    transforms: ["jsx", "imports"],
    jsxRuntime: "automatic",
    filePath: "App.jsx",
  });
  const module = { exports: {} as Record<string, unknown> };
  new Function("require", "module", "exports", code)(
    require,
    module,
    module.exports,
  );
  const App = module.exports.default;
  if (typeof App !== "function")
    throw new Error("App.jsx needs a default export: the component to render.");
  const root = ReactDOMClient.createRoot(document.getElementById("root")!, {
    onUncaughtError: (error) => report({ type: "error", text: show(error) }),
  });
  root.render(React.createElement(App as React.FunctionComponent));
}

addEventListener("message", (event: MessageEvent<Request>) => {
  if (event.source !== parent || event.data?.type !== "run") return;
  try {
    run(event.data.files);
  } catch (error) {
    report({ type: "error", text: show(error) });
  }
});

report({ type: "ready" });
