import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Greeting } from "./greeting.jsx";

test("the heading greets Ada by name", () => {
  render(<Greeting name="Ada" unread={3} />);
  expect(screen.getByRole("heading").textContent).toBe("Hello, Ada!");
});

test("3 unread messages are counted in the plural", () => {
  render(<Greeting name="Ada" unread={3} />);
  expect(screen.getByRole("paragraph").textContent).toBe(
    "You have 3 new messages",
  );
});

test("1 unread message is counted in the singular", () => {
  render(<Greeting name="Grace" unread={1} />);
  expect(screen.getByRole("paragraph").textContent).toBe(
    "You have 1 new message",
  );
});

test("no unread messages shows no paragraph and no stray 0", () => {
  const { container } = render(<Greeting name="Linus" unread={0} />);
  expect(screen.queryByRole("paragraph")).toBeNull();
  expect(container.textContent).toBe("Hello, Linus!");
});
