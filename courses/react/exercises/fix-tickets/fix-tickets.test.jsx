import { expect, test } from "bun:test";
import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { Tickets } from "./fix-tickets.jsx";

function tickets() {
  return screen.queryAllByRole("listitem").map((li) => li.textContent);
}

test("tickets are numbered from 1 in order", () => {
  render(<Tickets names={["Ada", "Grace", "Linus"]} />);
  expect(tickets()).toEqual(["1. Ada", "2. Grace", "3. Linus"]);
});

test("a second render numbers the tickets the same way", () => {
  const { rerender } = render(<Tickets names={["Ada", "Grace"]} />);
  rerender(<Tickets names={["Ada", "Grace"]} />);
  expect(tickets()).toEqual(["1. Ada", "2. Grace"]);
});

test("a new list starts again from 1", () => {
  const { rerender } = render(<Tickets names={["Ada", "Grace"]} />);
  rerender(<Tickets names={["Linus"]} />);
  expect(tickets()).toEqual(["1. Linus"]);
});

test("the numbers hold under StrictMode, which renders each component twice", () => {
  render(
    <StrictMode>
      <Tickets names={["Ada", "Grace", "Linus"]} />
    </StrictMode>,
  );
  expect(tickets()).toEqual(["1. Ada", "2. Grace", "3. Linus"]);
});
