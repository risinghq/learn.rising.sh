import { expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Nonogram } from "./nonogram.jsx";

const HEART = Object.freeze(["#.#", "###", ".#."]);
const GAP = Object.freeze(["##.##", "....."]);
const DIAGONAL = Object.freeze(["#.", ".#"]);

function start(picture) {
  render(<Nonogram picture={picture} />);
  return userEvent.setup();
}

const button = (name) => screen.getByRole("button", { name });
const status = () => screen.getByRole("status").textContent;

function squares() {
  return within(screen.getByRole("group", { name: "Squares" })).getAllByRole(
    "button",
  );
}

/** What is in the squares, row by row. */
const inside = () =>
  squares().map((square) => square.getAttribute("aria-label").split(": ")[1]);

function clues(name) {
  const list = screen.getByRole("list", { name });
  return within(list)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

/** Clicks each place, such as `[1, 3]` for the first row and third column. */
async function click(user, ...places) {
  for (const [row, column] of places) {
    // oxlint-disable-next-line no-await-in-loop
    await user.click(button(new RegExp(`^Row ${row}, column ${column}:`)));
  }
}

test("1. the clues count the groups of each line", () => {
  start(HEART);
  expect(clues("Row clues")).toEqual(["1 1", "3", "1"]);
  expect(clues("Column clues")).toEqual(["2", "2", "2"]);
});

test("2. a line without filled squares is 0, and finished", () => {
  start(GAP);
  expect(clues("Row clues")).toEqual(["2 2", "0 ✓"]);
  expect(clues("Column clues")).toEqual(["1", "1", "0 ✓", "1", "1"]);
});

test("3. a square goes from empty to filled to crossed and back", async () => {
  const user = start(DIAGONAL);
  expect(inside()).toEqual(["empty", "empty", "empty", "empty"]);
  await click(user, [1, 2]);
  expect(inside()).toEqual(["empty", "filled", "empty", "empty"]);
  await click(user, [1, 2]);
  expect(inside()).toEqual(["empty", "crossed", "empty", "empty"]);
  await click(user, [1, 2]);
  expect(inside()).toEqual(["empty", "empty", "empty", "empty"]);
});

test("4. a finished clue gets a tick, and loses it", async () => {
  const user = start(HEART);
  await click(user, [1, 1], [1, 2]);
  expect(clues("Row clues")).toEqual(["1 1", "3", "1"]);
  await click(user, [1, 2], [1, 3]);
  expect(clues("Row clues")).toEqual(["1 1 ✓", "3", "1"]);
  await click(user, [1, 3]);
  expect(clues("Row clues")).toEqual(["1 1", "3", "1"]);
});

test("5. Undo goes back one move at a time", async () => {
  const user = start(DIAGONAL);
  expect(button("Undo").disabled).toBe(true);
  await click(user, [1, 1], [2, 2], [2, 2]);
  await user.click(button("Undo"));
  expect(inside()).toEqual(["filled", "empty", "empty", "filled"]);
  await user.click(button("Undo"));
  expect(inside()).toEqual(["filled", "empty", "empty", "empty"]);
  await user.click(button("Undo"));
  expect(inside()).toEqual(["empty", "empty", "empty", "empty"]);
  expect(button("Undo").disabled).toBe(true);
});

test("6. Clear empties the squares, and Undo brings them back", async () => {
  const user = start(DIAGONAL);
  expect(button("Clear").disabled).toBe(true);
  await click(user, [1, 2], [2, 2]);
  await user.click(button("Clear"));
  expect(inside()).toEqual(["empty", "empty", "empty", "empty"]);
  expect(button("Clear").disabled).toBe(true);
  await user.click(button("Undo"));
  expect(inside()).toEqual(["empty", "filled", "empty", "filled"]);
});

test("7. the puzzle is solved when every clue is finished", async () => {
  const user = start(HEART);
  await click(user, [1, 1], [1, 3], [2, 1], [2, 2], [2, 3]);
  expect(status()).toBe("");
  await click(user, [3, 2]);
  expect(status()).toBe("Solved! Moves: 6");
});

test("8. another answer to the same clues also solves it", async () => {
  const user = start(DIAGONAL);
  await click(user, [1, 2], [2, 1]);
  expect(status()).toBe("Solved! Moves: 2");
});

test("9. Undo takes the message and the move away", async () => {
  const user = start(DIAGONAL);
  await click(user, [1, 1], [2, 2]);
  await user.click(button("Undo"));
  expect(status()).toBe("");
  await click(user, [2, 2]);
  expect(status()).toBe("Solved! Moves: 2");
});
