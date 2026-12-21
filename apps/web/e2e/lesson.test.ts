import { expect, test } from "bun:test";
import { open } from "./browser";

test("the notes drawer opens, closes on Escape and on the scrim", async () => {
  const { page, context } = await open();
  const drawer = page.locator('aside[aria-label="Your notes"]');
  expect(await drawer.getAttribute("inert")).not.toBeNull();

  await page.locator('header button[aria-label="Your notes"]').click();
  await page.waitForFunction(() =>
    document
      .querySelector('aside[aria-label="Your notes"]')
      ?.hasAttribute("data-open"),
  );
  expect(await drawer.getAttribute("inert")).toBeNull();

  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () =>
      !document
        .querySelector('aside[aria-label="Your notes"]')
        ?.hasAttribute("data-open"),
  );

  await page.locator('header button[aria-label="Your notes"]').click();
  await page.mouse.click(10, 400);
  await page.waitForFunction(
    () =>
      !document
        .querySelector('aside[aria-label="Your notes"]')
        ?.hasAttribute("data-open"),
  );
  await context.close();
});

test("one header button holds the bookmark and the notes", async () => {
  const { page, context } = await open();
  expect(
    await page.locator("header button[aria-label='Your notes']").count(),
  ).toBe(1);
  await context.close();
});

test("the next lesson keeps the sidebar in place and its current item in view", async () => {
  const { page, context } = await open();
  const list = page.locator("#contents-list");
  const before = await list.boundingBox();
  await page.locator('a[rel="next"]').first().click();
  await page.waitForURL("**/kahan-sum");
  await page.waitForLoadState("networkidle");
  const after = await list.boundingBox();
  expect(after?.x).toBe(before?.x);
  expect(after?.width).toBe(before?.width);

  const visible = await page.evaluate(() => {
    const box = document
      .querySelector("#contents-list")
      ?.getBoundingClientRect();
    const current = document
      .querySelector('#contents-list [aria-current="page"]')
      ?.getBoundingClientRect();
    return (
      !!box &&
      !!current &&
      current.top >= box.top - 1 &&
      current.bottom <= box.bottom + 1
    );
  });
  expect(visible).toBe(true);
  await context.close();
});

test("an exercise is offered inside the section that teaches it", async () => {
  const { page, context } = await open("/git/everyday-git");
  const offered = (title: string) =>
    page
      .locator("section", { has: page.getByRole("heading", { name: title }) })
      .locator('a[href$="/gitignore"]')
      .count();
  expect(await offered("Working with others")).toBe(0);
  expect(await offered("What stays out of the repository")).toBe(1);
  await context.close();
});
