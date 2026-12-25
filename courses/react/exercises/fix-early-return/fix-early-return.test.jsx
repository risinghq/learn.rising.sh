import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Recipe } from "./fix-early-return.jsx";

const SOUP = Object.freeze({
  name: "Onion soup",
  steps: ["Slice the onions", "Wait an hour"],
});

const heading = () => screen.getByRole("heading").textContent;

function steps() {
  return screen.queryAllByRole("listitem").map((item) => item.textContent);
}

test("a recipe that is still loading says so", () => {
  render(<Recipe recipe={null} />);
  expect(screen.queryAllByText("Loading…").length).toBe(1);
});

test("the recipe appears when it arrives", () => {
  const { rerender } = render(<Recipe recipe={null} />);
  rerender(<Recipe recipe={SOUP} />);
  expect(heading()).toBe("Onion soup for 2");
});

test("the button shows the steps and hides them", async () => {
  const user = userEvent.setup();
  render(<Recipe recipe={SOUP} />);
  expect(steps()).toEqual([]);
  await user.click(screen.getByRole("button", { name: "Steps" }));
  expect(steps()).toEqual(["Slice the onions", "Wait an hour"]);
  await user.click(screen.getByRole("button", { name: "Steps" }));
  expect(steps()).toEqual([]);
});

test("one more person changes the heading and not the steps", async () => {
  const user = userEvent.setup();
  render(<Recipe recipe={SOUP} />);
  await user.click(screen.getByRole("button", { name: "One more person" }));
  expect(heading()).toBe("Onion soup for 3");
  expect(steps()).toEqual([]);
});
