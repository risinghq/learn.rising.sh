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
  await page.getByText("Sign in").first().waitFor();
  await openLibrary(page);
  await page.getByText("Nothing saved yet").waitFor();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    ANSWER,
  );
  await context.close();
});
