import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SeatMap } from "./seat-map.jsx";

const ROWS = Object.freeze(["A", "B"]);
const TAKEN = Object.freeze(["A2"]);

function start() {
  render(<SeatMap rows={ROWS} seatsPerRow={3} taken={TAKEN} />);
  return userEvent.setup();
}

const seat = (name) => screen.getByRole("button", { name });
const pressed = (name) => seat(name).getAttribute("aria-pressed");
const summary = () => screen.getByText(/seats/i, { selector: "p" }).textContent;

test("1. there is a button for every seat, row by row", () => {
  start();
  const buttons = screen.getAllByRole("button");
  expect(buttons.map((button) => button.textContent).join(" ")).toBe(
    "A1 A2 A3 B1 B2 B3",
  );
  expect([...new Set(buttons.map((button) => button.className))]).toEqual([
    "seat",
  ]);
});

test("2. the stylesheet gets the number of columns", () => {
  start();
  const group = screen.getByRole("group", { name: "Seats" });
  expect(group.style.getPropertyValue("--columns")).toBe("3");
});

test("3. no seat is picked at first", () => {
  start();
  expect(pressed("A1")).toBe("false");
  expect(summary()).toBe("No seats yet");
});

test("4. a click picks a seat", async () => {
  const user = start();
  await user.click(seat("B3"));
  expect(pressed("B3")).toBe("true");
  expect(pressed("B1")).toBe("false");
  expect(summary()).toBe("Your seats: B3");
});

test("5. the picked seats follow the order of the map", async () => {
  const user = start();
  await user.click(seat("B3"));
  await user.click(seat("A1"));
  expect(summary()).toBe("Your seats: A1, B3");
});

test("6. another click lets the seat go", async () => {
  const user = start();
  await user.click(seat("A1"));
  await user.click(seat("A1"));
  expect(pressed("A1")).toBe("false");
  expect(summary()).toBe("No seats yet");
});

test("7. a taken seat is disabled", () => {
  start();
  expect(seat("A2").disabled).toBe(true);
  expect(seat("A1").disabled).toBe(false);
});
