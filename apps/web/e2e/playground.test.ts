import { expect, test } from "bun:test";
import { open } from "./browser";

test("the playground runs the code and prints into Output", async () => {
  const { page, context, diagnostics } = await open();
  const playground = page.locator("[data-playground]").first();
  const printed = playground.locator("pre[data-stream]").first();
  await playground.getByRole("button", { name: "Run" }).click();
  await printed.waitFor({ timeout: 60_000 });
  expect((await printed.innerText()).trim()).not.toBe("");

  await playground.locator(".cm-content").click();
  await page.keyboard.press("Control+End");
  await page.keyboard.type("\nprint('from the keyboard')");
  await playground
    .getByRole("button", { name: "Stop" })
    .waitFor({ state: "detached" });
  await page.keyboard.press("Control+Enter");
  await printed
    .filter({ hasText: "from the keyboard" })
    .waitFor({ timeout: 60_000 });
  expect(diagnostics).toEqual([]);
  await context.close();
});

test("the React playground renders again on Ctrl+Enter", async () => {
  const { page, context, diagnostics } = await open("/react/lists");
  const playground = page.locator("[data-playground]").first();
  await playground.scrollIntoViewIfNeeded();
  const result = playground.locator("iframe");
  await result.waitFor();
  const first = await result.elementHandle();
  await playground.locator(".cm-content").click();
  await page.keyboard.press("Control+Enter");
  await page.waitForFunction((frame) => !frame?.isConnected, first);
  await result.waitFor();
  expect(diagnostics).toEqual([]);
  await context.close();
});
