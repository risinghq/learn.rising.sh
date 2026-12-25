import { expect, test } from "bun:test";
import axe from "axe-core";
import type { AxeResults } from "axe-core";
import type { Page } from "playwright-core";
import { BASE, open, signIn } from "./browser";

const PHONE = { width: 390, height: 844 };

async function faultsIn(
  page: Page,
  colorScheme: "light" | "dark",
): Promise<string[]> {
  await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
  const { violations } = await page.evaluate(
    () =>
      (window as unknown as { axe: typeof axe }).axe.run(document, {
        resultTypes: ["violations"],
        rules: { "target-size": { enabled: true } },
      }) as Promise<AxeResults>,
  );
  const path = new URL(page.url()).pathname;
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(
      (node) => `${path} ${colorScheme} ${id}: ${node.html.slice(0, 120)}`,
    ),
  );
}

/** Every rule axe breaks on the page as it stands, in the light theme and in the dark one. */
async function faults(page: Page): Promise<string[]> {
  await page.evaluate(axe.source);
  const light = await faultsIn(page, "light");
  return [...light, ...(await faultsIn(page, "dark"))];
}

/** What the keyboard is on: its label, or else its text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const at = document.activeElement;
    return at?.getAttribute("aria-label") ?? at?.textContent?.trim() ?? "";
  });

const MISSING = "/no-such-page";
const GUEST_PAGES = [
  "/",
  "/react/",
  "/react/lists",
  "/git/branches-and-merge",
  "/computational-physics/roundoff",
  "/library",
  "/signin",
  MISSING,
];

const LEARNER_PAGES = [
  "/profile",
  "/numerical-methods/",
  "/numerical-methods/certificate",
  "/credentials/fx-earned-credential",
  "/device",
];

test("every kind of page passes axe in both themes", async () => {
  const { context } = await open("/", PHONE);
  const audit = async (path: string) => {
    const page = await context.newPage();
    const response = await page.goto(`${BASE}${path}`, {
      waitUntil: "networkidle",
    });
    // A renamed lesson would otherwise pass as one more look at the 404 page.
    const status = path === MISSING ? 404 : 200;
    if (response?.status() !== status)
      return [`${path} answered ${response?.status()}`];

    const found = await faults(page);
    await page.close();
    return found;
  };

  const guest = await Promise.all(GUEST_PAGES.map(audit));
  await signIn(context, "fx-earned");
  const learner = await Promise.all(LEARNER_PAGES.map(audit));

  expect([...guest, ...learner].flat()).toEqual([]);
  await context.close();
});

test("the skip link jumps over the header", async () => {
  const { page, context } = await open();
  await page.keyboard.press("Tab");
  expect(await focused(page)).toBe("Skip to content");

  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
  await context.close();
});

test("the notes drawer keeps the keyboard and gives it back", async () => {
  const { page, context } = await open();
  await page.locator('header button[aria-label="Your notes"]').press("Enter");
  const drawer = page.getByRole("dialog", { name: "Your notes" });
  await drawer.waitFor();
  expect(await faults(page)).toEqual([]);
  expect(
    await drawer.evaluate((node) => node.contains(document.activeElement)),
  ).toBe(true);

  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  expect(await focused(page)).toBe("Your notes");
  await context.close();
});

test("a note opens on the selected words and Escape returns to them", async () => {
  const { page, context } = await open();
  const paragraph = page.locator("[data-annotatable] p").first();
  await paragraph.dblclick({ position: { x: 20, y: 12 } });
  await page.getByRole("group", { name: "Selected text" }).waitFor();
  expect(await faults(page)).toEqual([]);

  await page.getByRole("button", { name: "Note", exact: true }).click();
  await page.getByRole("dialog", { name: "Note", exact: true }).waitFor();
  expect(await focused(page)).toBe("Your note");
  expect(await faults(page)).toEqual([]);

  await page.keyboard.type("Remember this");
  await page.keyboard.press("Escape");
  expect(
    await paragraph.evaluate((node) => node === document.activeElement),
  ).toBe(true);
  await context.close();
});

test("Escape closes the account menu and returns to its button", async () => {
  const { page, context } = await open("/library");
  await signIn(context, "fx-half");
  await page.reload({ waitUntil: "networkidle" });
  const account = page.getByRole("button", { name: "Account" });
  await account.press("Enter");
  await page.keyboard.press("Tab");
  expect(await focused(page)).toBe("Profile");
  expect(await faults(page)).toEqual([]);

  await page.keyboard.press("Escape");
  expect(await account.getAttribute("aria-expanded")).toBe("false");
  expect(await focused(page)).toEndWith("Account");
  await context.close();
});

test("search names its field and points at the chosen result", async () => {
  const { page, context } = await open("/");
  await page.keyboard.press("Control+k");
  const field = page.getByRole("combobox");
  await field.fill("roundoff");
  await page.getByRole("option").first().waitFor();
  expect(await faults(page)).toEqual([]);

  const active = await field.getAttribute("aria-activedescendant");
  expect(await page.locator(`#${active}`).getAttribute("aria-selected")).toBe(
    "true",
  );

  await field.fill("zzzzzz");
  await page.getByRole("option").first().waitFor({ state: "detached" });
  expect(await field.getAttribute("aria-expanded")).toBe("false");
  expect(await faults(page)).toEqual([]);
  await context.close();
});

test("an answered question says which option was right and keeps the keyboard", async () => {
  const { page, context } = await open("/react/lists");
  const options = page.getByRole("group", { name: "Pick one" }).first();
  const first = options.getByRole("button").first();
  await first.press("Enter");
  await options.getByText("Right answer").waitFor({ state: "attached" });
  expect(await faults(page)).toEqual([]);

  await page.getByRole("button", { name: "Try again" }).first().press("Enter");
  expect(await first.getAttribute("aria-disabled")).toBeNull();
  expect(await first.evaluate((node) => node === document.activeElement)).toBe(
    true,
  );
  await context.close();
});

test("the arrow keys move between the playground's tabs", async () => {
  const { page, context } = await open("/react/lists");
  const views = page
    .locator("[data-playground]")
    .first()
    .getByRole("tablist")
    .last();
  const last = views.getByRole("tab").last();
  await views.getByRole("tab").first().press("End");
  expect(await last.getAttribute("aria-selected")).toBe("true");
  expect(await last.evaluate((node) => node === document.activeElement)).toBe(
    true,
  );
  const panel = page.locator(
    `[id="${await last.getAttribute("aria-controls")}"]`,
  );
  expect(await panel.getAttribute("role")).toBe("tabpanel");
  expect(await faults(page)).toEqual([]);
  await context.close();
});

test("deleting a saved item moves the keyboard to the next one", async () => {
  const { page, context } = await open("/library");
  await page.evaluate(() => {
    const entries = {
      "git/bookmark/undo-and-rescue/bisect": {
        value: { lesson: "undo-and-rescue", exercise: "bisect", at: 1 },
        changedAt: 1,
        unsent: true,
      },
      "git/bookmark/undo-and-rescue": {
        value: { lesson: "undo-and-rescue", at: 2 },
        changedAt: 2,
        unsent: true,
      },
    };
    localStorage.setItem(
      "rising-saved:guest",
      JSON.stringify({ rev: 0, entries }),
    );
  });
  await page.reload({ waitUntil: "networkidle" });
  const buttons = page.getByRole("button", { name: "Remove the bookmark" });
  expect(await buttons.count()).toBe(2);
  expect(await faults(page)).toEqual([]);

  await buttons.first().press("Enter");
  expect(await focused(page)).toStartWith("Remove the bookmark");
  await buttons.first().press("Enter");
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("H1");
  await context.close();
});
