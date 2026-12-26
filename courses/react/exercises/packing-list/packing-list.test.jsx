import { afterEach, beforeEach, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { PackingList } from "./packing-list.jsx";

const ITEMS = [
  { id: "p", name: "Passport" },
  { id: "s", name: "Socks" },
  { id: "c", name: "Charger" },
  { id: "b", name: "Book" },
];

let movements;

// A browser takes a picture, runs the update and takes another. This one only
// runs the update and counts.
function startViewTransition({ update }) {
  movements += 1;
  const done = Promise.resolve().then(update);
  return {
    ready: done,
    updateCallbackDone: done,
    finished: done,
    skipTransition() {},
  };
}

beforeEach(() => {
  movements = 0;
  document.startViewTransition = startViewTransition;
  document.fonts ??= { status: "loaded" };
});

afterEach(() => {
  delete document.startViewTransition;
});

const settle = (work) =>
  act(async () => {
    work();
    await new Promise((resolve) => setTimeout(resolve, 5));
  });

const thing = (name) => screen.getByRole("button", { name });
const press = (name) => settle(() => fireEvent.click(thing(name)));
const find = (text) =>
  settle(() =>
    fireEvent.change(screen.getByLabelText("Find"), {
      target: { value: text },
    }),
  );

function names() {
  return screen
    .queryAllByRole("button")
    .filter((button) => button.hasAttribute("aria-pressed"))
    .map((button) => button.textContent.trim());
}

test("1. shows every thing, not packed", () => {
  render(<PackingList items={ITEMS} />);
  expect(names()).toEqual(["Passport", "Socks", "Charger", "Book"]);
  expect(thing("Socks").getAttribute("aria-pressed")).toBe("false");
  screen.getByText("4 left to pack");
});

test("2. a packed thing goes to the end", async () => {
  render(<PackingList items={ITEMS} />);
  await press("Passport");
  expect(names()).toEqual(["Socks", "Charger", "Book", "Passport"]);
  expect(thing("Passport").getAttribute("aria-pressed")).toBe("true");
  screen.getByText("3 left to pack");
});

test("3. both groups keep the order of the items", async () => {
  render(<PackingList items={ITEMS} />);
  await press("Charger");
  await press("Passport");
  expect(names()).toEqual(["Socks", "Book", "Passport", "Charger"]);
});

test("4. a second click takes it out again", async () => {
  render(<PackingList items={ITEMS} />);
  await press("Socks");
  await press("Socks");
  expect(names()).toEqual(["Passport", "Socks", "Charger", "Book"]);
  screen.getByText("4 left to pack");
});

test("5. a removed thing is gone and is not counted", async () => {
  render(<PackingList items={ITEMS} />);
  await press("Remove Socks");
  expect(names()).toEqual(["Passport", "Charger", "Book"]);
  screen.getByText("3 left to pack");
});

test("6. says when all is packed", async () => {
  render(<PackingList items={ITEMS.slice(0, 2)} />);
  await press("Passport");
  await press("Remove Socks");
  screen.getByText("All packed");
});

test("7. Find shows a part of the list and counts all of it", async () => {
  render(<PackingList items={ITEMS} />);
  await find("PASS");
  expect(names()).toEqual(["Passport"]);
  screen.getByText("4 left to pack");
  await find("");
  expect(names()).toHaveLength(4);
});

test("8. packing and removing move the rows", async () => {
  render(<PackingList items={ITEMS} />);
  await press("Passport");
  expect(movements).toBe(1);
  await press("Remove Socks");
  expect(movements).toBe(2);
});

test("9. a row that moves is still the same row", async () => {
  render(<PackingList items={ITEMS} />);
  const passport = thing("Passport");
  await press("Passport");
  expect(thing("Passport") === passport).toBe(true);
});

test("10. typing moves nothing", async () => {
  render(<PackingList items={ITEMS} />);
  await find("o");
  expect(names()).toEqual(["Passport", "Socks", "Book"]);
  expect(movements).toBe(0);
});
