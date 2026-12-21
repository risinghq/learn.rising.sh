import { expect, test } from "bun:test";
import { BASE, open, signIn } from "./browser";

const PATHS = [
  "/",
  "/library",
  "/numerical-methods",
  "/computational-physics/roundoff",
];

/** A miss leaves the server's markup on screen, which then never updates or responds. */
test("signed-in pages take over the markup the server sent", async () => {
  const { context } = await open("/library");
  await signIn(context, "fx-half");
  const misses: string[] = [];
  await Promise.all(
    PATHS.map(async (path) => {
      const page = await context.newPage();
      page.on("console", (message) => {
        if (/hydration/i.test(message.text())) misses.push(path);
      });
      await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    }),
  );
  expect(misses).toEqual([]);
  await context.close();
});
