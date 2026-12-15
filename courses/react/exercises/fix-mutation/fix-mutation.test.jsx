import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Cart, cartReducer } from "./fix-mutation.jsx";

function lines() {
  return screen.queryAllByRole("listitem").map((li) => li.textContent);
}

test("one click shows the item", async () => {
  render(<Cart />);
  await userEvent
    .setup()
    .click(screen.getByRole("button", { name: "Add apple" }));
  expect(lines()).toEqual(["apple x1"]);
});

test("the same item twice raises its quantity", async () => {
  const user = userEvent.setup();
  render(<Cart />);
  await user.click(screen.getByRole("button", { name: "Add apple" }));
  await user.click(screen.getByRole("button", { name: "Add apple" }));
  expect(lines()).toEqual(["apple x2"]);
  expect(screen.getByLabelText("items").textContent).toBe("2");
});

test("two items keep their order", async () => {
  const user = userEvent.setup();
  render(<Cart />);
  await user.click(screen.getByRole("button", { name: "Add pear" }));
  await user.click(screen.getByRole("button", { name: "Add apple" }));
  await user.click(screen.getByRole("button", { name: "Add pear" }));
  expect(lines()).toEqual(["pear x2", "apple x1"]);
});

test("the reducer leaves the old cart as it was", () => {
  const cart = Object.freeze([Object.freeze({ name: "apple", qty: 1 })]);
  expect(cartReducer(cart, { type: "add", name: "apple" })).toEqual([
    { name: "apple", qty: 2 },
  ]);
  expect(cartReducer(cart, { type: "add", name: "pear" })).toEqual([
    { name: "apple", qty: 1 },
    { name: "pear", qty: 1 },
  ]);
});
