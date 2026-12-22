import { expect, test } from "bun:test";
import { BASE, open, signIn } from "./browser";

const PATHS = [
  "/",
  "/library",
  "/numerical-methods",
  "/computational-physics/roundoff",
];

/** After a hydration miss the server's markup stays on screen and never updates or responds. */
test("signed-in pages take over the markup the server sent", async () => {
  const { context, diagnostics } = await open("/library");
  await signIn(context, "fx-half");
  await Promise.all(
    PATHS.map(async (path) => {
      const page = await context.newPage();
      await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    }),
  );
  expect(diagnostics).toEqual([]);
  await context.close();
});
