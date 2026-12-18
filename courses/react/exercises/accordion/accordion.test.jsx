import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion } from "./accordion.jsx";

const SECTIONS = Object.freeze(
  [
    { title: "Shipping", body: "We ship in two days." },
    { title: "Returns", body: "Return within 30 days." },
    { title: "Warranty", body: "One year on every part." },
  ].map(Object.freeze),
);

function expanded() {
  return screen
    .getAllByRole("button")
    .map((b) => b.getAttribute("aria-expanded"));
}

test("the first section starts open", () => {
  render(<Accordion sections={SECTIONS} />);
  expect(expanded()).toEqual(["true", "false", "false"]);
  expect(screen.getByText("We ship in two days.")).toBeTruthy();
  expect(screen.queryByText("Return within 30 days.")).toBeNull();
});

test("opening a section closes the one that was open", async () => {
  const user = userEvent.setup();
  render(<Accordion sections={SECTIONS} />);
  await user.click(screen.getByRole("button", { name: "Returns" }));
  expect(expanded()).toEqual(["false", "true", "false"]);
  expect(screen.getByText("Return within 30 days.")).toBeTruthy();
  expect(screen.queryByText("We ship in two days.")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Warranty" }));
  expect(expanded()).toEqual(["false", "false", "true"]);
});

test("clicking the open section closes it", async () => {
  const user = userEvent.setup();
  render(<Accordion sections={SECTIONS} />);
  await user.click(screen.getByRole("button", { name: "Shipping" }));
  expect(expanded()).toEqual(["false", "false", "false"]);
  expect(screen.queryByText("We ship in two days.")).toBeNull();
});
