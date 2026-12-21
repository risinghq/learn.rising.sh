import { expect, test } from "bun:test";
import { open } from "./browser";

test("a number question marks a wrong answer and then a right one", async () => {
  const { page, context } = await open("/computational-physics/lorenz");
  const input = page.getByLabel("Your answer").first();
  await input.fill("1");
  await page.getByRole("button", { name: "Check" }).first().click();
  await page.getByText("Not quite").first().waitFor();

  await input.fill("7.7");
  await page.getByRole("button", { name: "Check" }).first().click();
  await page.getByText("Right.").first().waitFor();
  await context.close();
});

test("a written answer is kept after a reload", async () => {
  const { page, context } = await open();
  const box = page.locator("textarea").first();
  await box.fill("Because the small term is lost when the sum is large.");
  await page
    .getByRole("button", { name: /show|reveal|compare/i })
    .first()
    .click();
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.locator("textarea").first().inputValue()).toContain(
    "small term",
  );
  await context.close();
});
