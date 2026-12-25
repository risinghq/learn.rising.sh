import { expect, test } from "bun:test";
import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExpenseForm } from "./fix-double-submit.jsx";

const button = (name) => screen.getByRole("button", { name });
const field = (name) => screen.getByLabelText(name);

function start() {
  const added = [];
  render(<ExpenseForm onAdd={(expense) => added.push(expense)} />);
  return { user: userEvent.setup(), added };
}

test("Add adds the expense", async () => {
  const { user, added } = start();
  await user.type(field("What"), "Taxi");
  await user.selectOptions(field("Category"), "Travel");
  await user.click(button("Add"));
  expect(added).toEqual([{ what: "Taxi", category: "Travel" }]);
  expect(field("What").value).toBe("");
});

test("saving a category adds no expense", async () => {
  const { user, added } = start();
  await user.type(field("What"), "Museum");
  await user.click(button("New category"));
  await user.type(field("Name"), "Tickets");
  await user.click(button("Save"));
  expect(added).toEqual([]);
  expect(field("What").value).toBe("Museum");
});

test("the saved category is picked for the expense", async () => {
  const { user, added } = start();
  await user.type(field("What"), "Museum");
  await user.click(button("New category"));
  await user.type(field("Name"), "Tickets");
  await user.click(button("Save"));
  expect(screen.queryAllByLabelText("Name").length).toBe(0);
  await user.click(button("Add"));
  expect(added).toEqual([{ what: "Museum", category: "Tickets" }]);
});

test("saving a category does not load the page again", async () => {
  const { user } = start();
  await user.click(button("New category"));
  const form = screen.getByRole("form", { name: "New category" });
  const submit = createEvent.submit(form);
  fireEvent(form, submit);
  expect(submit.defaultPrevented).toBe(true);
});
