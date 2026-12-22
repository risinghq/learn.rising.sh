import { expect, test } from "bun:test";
import { open } from "./browser";

test("a tab from before a deploy still opens its next page", async () => {
  const { page, context } = await open("/git");
  let gone = true;
  page.on("request", (request) => {
    if (request.isNavigationRequest()) gone = false;
  });
  await page.route(/\.(js|tsx?)(\?|$)/, (route) =>
    gone ? route.fulfill({ status: 404, body: "" }) : route.continue(),
  );
  await page.locator('a[href="/git/everyday-git"]').first().click();
  await page.getByRole("heading", { level: 1, name: "Everyday git" }).waitFor();
  expect(gone).toBe(false);
  await context.close();
});
