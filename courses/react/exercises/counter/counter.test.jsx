import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Counter } from "./counter.jsx";

function count() {
  return screen.getByLabelText("count").textContent;
}

async function click(name, times = 1) {
  const user = userEvent.setup();
  for (let i = 0; i < times; i++) {
    await user.click(screen.getByRole("button", { name }));
  }
}

test("the count starts at 0", () => {
  render(<Counter />);
  expect(count()).toBe("0");
});

test("+ adds one on each click", async () => {
  render(<Counter />);
  await click("+", 3);
  expect(count()).toBe("3");
});

test("- takes one away", async () => {
  render(<Counter />);
  await click("+", 2);
  await click("-");
  expect(count()).toBe("1");
});

test("- stops at 0", async () => {
  render(<Counter />);
  await click("+");
  await click("-", 3);
  expect(count()).toBe("0");
});

test("Reset goes back to 0", async () => {
  render(<Counter />);
  await click("+", 4);
  await click("Reset");
  expect(count()).toBe("0");
});
