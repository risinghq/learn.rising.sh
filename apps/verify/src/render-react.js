// Runs inside the React course through `rising run react -e`, after the verifier
// prepends `BLOCKS` and `MARK`. Each block is a module whose default export is a
// component; it is written to a scratch file so imports resolve through NODE_PATH.
// React exports `act` only from its development build, which the playground runs too.
process.env.NODE_ENV = "development";
const { GlobalRegistrator } = await import("@happy-dom/global-registrator");
GlobalRegistrator.register();
const { mkdtempSync, rmSync, writeFileSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");
const React = await import("react");
const { createRoot } = await import("react-dom/client");
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const folder = mkdtempSync(join(tmpdir(), "rising-lesson-"));
try {
  for (const [at, code] of BLOCKS.entries()) {
    const file = join(folder, `${at}.jsx`);
    writeFileSync(file, code);
    const { default: App } = await import(file);
    if (typeof App !== "function")
      throw new Error(
        "The block needs a default export: the component to render.",
      );
    let failure = null;
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host, {
      onUncaughtError: (error) => {
        failure = error;
      },
    });
    await React.act(() => root.render(React.createElement(App)));
    if (failure) throw failure;
    await React.act(() => root.unmount());
    host.remove();
    console.log(MARK);
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
