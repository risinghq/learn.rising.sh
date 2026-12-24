import { expect, test } from "bun:test";
import { open } from "./browser";

/** The local bucket holds no videos, so this covers the dialog and not playback. */
test("the hero opens the course's intro, and closing it stops the video", async () => {
  const { page, context, diagnostics } = await open("/git");
  const trigger = page.getByRole("button", { name: "Watch the intro" });
  const dialog = page.getByRole("dialog", { name: "Introduction to Git" });

  await trigger.focus();
  await page.keyboard.press("Enter");
  await dialog.locator("video").waitFor();
  expect(await dialog.locator(":focus").count()).toBe(1);

  await page.keyboard.press("Escape");
  await page.locator("video").waitFor({ state: "detached" });
  expect(await dialog.isVisible()).toBe(false);
  expect(await page.locator(":focus").textContent()).toContain(
    "Watch the intro",
  );
  expect(diagnostics).toEqual([]);
  await context.close();
});
