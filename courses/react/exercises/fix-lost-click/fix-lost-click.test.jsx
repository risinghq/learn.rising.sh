import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddButton } from "./fix-lost-click.jsx";

const button = () => screen.getByRole("button");

test("the button counts its clicks", async () => {
  const user = userEvent.setup();
  render(<AddButton>Add milk</AddButton>);
  expect(button().textContent).toBe("Add milk");
  await user.click(button());
  await user.click(button());
  expect(button().textContent).toBe("Add milk (2)");
});

test("the button counts and tells the page about each click", async () => {
  const user = userEvent.setup();
  const heard = [];
  render(
    <AddButton onClick={(event) => heard.push(event.type)}>Add milk</AddButton>,
  );
  await user.click(button());
  await user.click(button());
  expect(heard).toEqual(["click", "click"]);
  expect(button().textContent).toBe("Add milk (2)");
});

test("the other props still reach the button", () => {
  render(
    <AddButton disabled aria-label="Add a bottle of milk">
      Add
    </AddButton>,
  );
  expect(button().disabled).toBe(true);
  expect(button().getAttribute("aria-label")).toBe("Add a bottle of milk");
});
