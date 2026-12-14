import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Score } from "./fix-add-three.jsx";

function score() {
  return screen.getByLabelText("score").textContent;
}

test("the score starts at 0", () => {
  render(<Score />);
  expect(score()).toBe("0");
});

test("one click adds 3", async () => {
  const user = userEvent.setup();
  render(<Score />);
  await user.click(screen.getByRole("button", { name: "+3" }));
  expect(score()).toBe("3");
});

test("two clicks add 6", async () => {
  const user = userEvent.setup();
  render(<Score />);
  await user.click(screen.getByRole("button", { name: "+3" }));
  await user.click(screen.getByRole("button", { name: "+3" }));
  expect(score()).toBe("6");
});
