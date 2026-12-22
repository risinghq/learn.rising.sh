import { expect, test } from "bun:test";
import { BASE, open } from "./browser";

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

test("the notes drawer takes the focus and gives it back", async () => {
  const { page, context } = await open();
  const opener = page.locator('header button[aria-label="Your notes"]');
  const closer = page
    .locator('aside[aria-label="Your notes"]')
    .getByRole("button", { name: "Close" });
  const focused = (label: string) =>
    page.waitForFunction(
      (name) => document.activeElement?.getAttribute("aria-label") === name,
      label,
    );
  await opener.click();
  await focused("Close");
  await closer.click();
  await focused("Your notes");
  await context.close();
});

test("a triple click on a paragraph saves it as a note", async () => {
  const { page, context } = await open("/git/setup");
  const text = page.locator("[data-annotatable] p", { hasText: "ships git" });
  await text.click({ clickCount: 3 });
  await page.getByRole("button", { name: "Note", exact: true }).click();
  await page.getByPlaceholder("Write a note").fill("check mine");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.goto(`${BASE}/library`, { waitUntil: "networkidle" });
  await page.getByText("check mine").waitFor();
  await context.close();
});

test("a touch selection offers a note without a mouseup", async () => {
  const { page, context } = await open("/git/setup", {
    width: 412,
    height: 915,
  });
  await page
    .locator("[data-annotatable] p", { hasText: "ships git" })
    .evaluate((node) => {
      node.scrollIntoView({ block: "center" });
      node.dispatchEvent(
        new PointerEvent("pointerdown", {
          pointerType: "touch",
          bubbles: true,
        }),
      );
      getSelection()?.selectAllChildren(node);
    });
  await page.getByRole("button", { name: "Highlight", exact: true }).click();
  await page.goto(`${BASE}/library`, { waitUntil: "networkidle" });
  await page.getByText("ships git").waitFor();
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

test("Back returns to the place in the lesson the learner left", async () => {
  const { page, context } = await open("/git/branches-and-merge");
  const exercise = page.locator("section h3 + ul a").first();
  await exercise.scrollIntoViewIfNeeded();
  const place = await page.evaluate(() => scrollY);
  expect(place).toBeGreaterThan(1000);
  await exercise.click();
  await page.waitForURL("**/git/branches-and-merge/*");
  await page.locator("h1 + div code").waitFor();
  await page.goBack();
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 5, place);
  await context.close();
});

test("search opens a section of another lesson at its heading", async () => {
  const { page, context } = await open("/git/setup");
  await page.keyboard.press("/");
  await page.keyboard.type("git worktree");
  await page
    .locator("#search-results li")
    .filter({ hasText: "A second working tree" })
    .waitFor();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/git/*#*");
  await page.waitForFunction(() => {
    const heading = document.getElementById(location.hash.slice(1));
    const top = heading?.getBoundingClientRect().top ?? -1;
    return scrollY > 0 && top >= 0 && top < innerHeight / 2;
  });
  await context.close();
});

test("an exercise that moved to another lesson opens from its old address", async () => {
  const { page, context } = await open("/git/undo-and-rescue/bisect");
  await page.waitForURL("**/git/bisect/bisect");
  await page.getByRole("heading", { level: 1 }).waitFor();
  await context.close();
});

test("a link to a section that moved opens it in the lesson that holds it now", async () => {
  const { page, context } = await open("/git/undo-and-rescue#search-by-halves");
  await page.waitForURL("**/git/bisect#search-by-halves");
  await page.waitForFunction(() => {
    const top = document
      .getElementById("search-by-halves")
      ?.getBoundingClientRect().top;
    return top !== undefined && top >= 0 && top < innerHeight / 2;
  });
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
