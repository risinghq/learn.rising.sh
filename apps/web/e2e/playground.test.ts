import { expect, test } from "bun:test";
import { open } from "./browser";

test("the playground runs the code and prints into Output", async () => {
  const { page, context } = await open();
  const playground = page.locator("[data-playground]").first();
  await playground.getByRole("button", { name: "Run" }).click();
  await playground
    .locator("pre[data-stream]")
    .first()
    .waitFor({ timeout: 60_000 });
  expect(
    (await playground.locator("pre[data-stream]").first().innerText()).trim(),
  ).not.toBe("");
  await context.close();
});
