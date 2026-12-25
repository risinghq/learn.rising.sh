import { expect, test } from "bun:test";
import type { Page } from "playwright-core";
import { BASE, open, signIn } from "./browser";

const ANSWER = "Subtracting two close numbers loses their digits.";

/** The page fetches the account's copy after it loads, so another device's edit takes a moment. */
async function openLibrary(page: Page): Promise<void> {
  await page.goto(`${BASE}/library`, { waitUntil: "networkidle" });
}

test("a guest's answer joins the account and follows it to another device", async () => {
  const { page: laptop, context } = await open();
  await laptop.locator("textarea").first().fill(ANSWER);
  await laptop
    .getByRole("button", { name: /show|reveal|compare/i })
    .first()
    .click();

  await signIn(context, "fx-new");
  await openLibrary(laptop);
  await laptop.getByText(ANSWER).waitFor();

  const { page: phone, context: other } = await open("/library");
  await phone.getByText("Nothing saved yet").waitFor();
  await signIn(other, "fx-new");
  await openLibrary(phone);
  await phone.getByText(ANSWER).waitFor();

  await phone.getByRole("button", { name: "Delete" }).click();
  await phone.getByText("Nothing saved yet").waitFor();
  await phone.waitForResponse(
    (response) => response.request().method() === "POST",
  );

  await openLibrary(laptop);
  await laptop.getByText("Nothing saved yet").waitFor();
  await context.close();
  await other.close();
});

/** What a guest's browser holds when each item was saved in a lesson it has since left. */
const LEFT_BEHIND = {
  "git/bookmark/undo-and-rescue/bisect": {
    lesson: "undo-and-rescue",
    exercise: "bisect",
    at: 1,
  },
  "git/note/n1": {
    id: "n1",
    lesson: "undo-and-rescue",
    section: "search-by-halves",
    quote: "halves",
    prefix: "",
    suffix: "",
    text: "Seven tests for a hundred commits",
    at: 2,
  },
  "computational-physics/answer/roundoff/drag": {
    text: ANSWER,
    ticks: [0],
    at: 3,
  },
};

test("saved items follow what they belong to into another lesson", async () => {
  const { page, context } = await open("/library");
  await page.evaluate((items) => {
    const entries = Object.fromEntries(
      Object.entries(items).map(([key, value]) => [
        key,
        { value, changedAt: value.at, unsent: true },
      ]),
    );
    localStorage.setItem(
      "rising-saved:guest",
      JSON.stringify({ rev: 0, entries }),
    );
  }, LEFT_BEHIND);
  await openLibrary(page);
  const main = page.getByRole("main");
  await main.locator('a[href="/git/bisect#search-by-halves"]').waitFor();
  await main.locator('a[href="/computational-physics/yoshida"]').click();
  await page.waitForURL("**/computational-physics/yoshida");
  await page.waitForFunction(
    (text) =>
      [...document.querySelectorAll("textarea")].some(
        (box) => box.value === text,
      ),
    ANSWER,
  );

  await openLibrary(page);
  await main.locator('a[href="/git/bisect#exercise:bisect"]').click();
  await page.waitForURL("**/git/bisect#exercise:bisect");
  await openLibrary(page);
  await main.getByRole("button", { name: "Remove the bookmark" }).click();
  await main.locator('a[href="/git/bisect#search-by-halves"]').waitFor();
  expect(
    await main.locator('a[href="/git/bisect#exercise:bisect"]').count(),
  ).toBe(0);
  await context.close();
});

test("signing out leaves none of the account's notes on the device", async () => {
  const { page, context } = await open("/library");
  await signIn(context, "fx-half");
  await page.goto(`${BASE}/computational-physics/roundoff`, {
    waitUntil: "networkidle",
  });
  await page.locator("textarea").first().fill(ANSWER);
  await page
    .getByRole("button", { name: /show|reveal|compare/i })
    .first()
    .click();

  await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
  await page
    .getByRole("main")
    .getByRole("button", { name: "Sign out" })
    .click();
  await page.waitForFunction(() => {
    const [visit] = performance.getEntriesByType("navigation");
    return (
      (visit as PerformanceNavigationTiming).type === "reload" &&
      document.readyState === "complete"
    );
  });
  await page.getByText("Sign in").first().waitFor();
  await openLibrary(page);
  await page.getByText("Nothing saved yet").waitFor();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    ANSWER,
  );
  await context.close();
});
