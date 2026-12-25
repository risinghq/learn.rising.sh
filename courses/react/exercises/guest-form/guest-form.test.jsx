import { expect, test } from "bun:test";
import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GuestForm } from "./guest-form.jsx";

const field = (name) => screen.getByLabelText(name);
const add = (user) => user.click(screen.getByRole("button", { name: "Add" }));

function focused() {
  const name = ["Name", "Seats"].find(
    (n) => field(n) === document.activeElement,
  );
  return name ?? "none of the fields";
}

function start() {
  const added = [];
  const user = userEvent.setup();
  render(<GuestForm onAdd={(guest) => added.push(guest)} />);
  return { user, added };
}

test("Add sends the name and the seats as a number", async () => {
  const { user, added } = start();
  await user.type(field("Name"), "Mei");
  await user.type(field("Seats"), "2");
  await add(user);
  expect(added).toEqual([{ name: "Mei", seats: 2 }]);
});

test("Enter sends the guest too", async () => {
  const { user, added } = start();
  await user.type(field("Name"), "Mei");
  await user.type(field("Seats"), "2{Enter}");
  expect(added).toEqual([{ name: "Mei", seats: 2 }]);
});

test("the browser does not load the page again", () => {
  start();
  const form = field("Name").closest("form");
  const submit = createEvent.submit(form);
  fireEvent(form, submit);
  expect(`prevented: ${submit.defaultPrevented}`).toBe("prevented: true");
});

test("after Add the fields are empty and the focus is on Name", async () => {
  const { user } = start();
  await user.type(field("Name"), "Mei");
  await user.type(field("Seats"), "2");
  await add(user);
  expect(field("Name").value).toBe("");
  expect(field("Seats").value).toBe("");
  expect(focused()).toBe("Name");
});

test("a guest with no name is refused, with the focus on Name", async () => {
  const { user, added } = start();
  await user.type(field("Seats"), "2");
  await add(user);
  expect(screen.getByRole("alert").textContent).toBe("Enter a name");
  expect(focused()).toBe("Name");
  expect(added).toEqual([]);
});

test("zero, no or unreadable seats are refused, with the focus on Seats", async () => {
  const { user, added } = start();
  await user.type(field("Name"), "Mei");
  for (const seats of ["0", " ", "two"]) {
    await user.clear(field("Seats"));
    await user.type(field("Seats"), seats);
    await add(user);
    expect(screen.getByRole("alert").textContent).toBe(
      "Enter at least one seat",
    );
    expect(focused()).toBe("Seats");
  }
  expect(added).toEqual([]);
});

test("the error leaves once the guest is added", async () => {
  const { user } = start();
  await user.type(field("Name"), "Mei");
  await add(user);
  await user.type(field("Seats"), "2");
  await add(user);
  expect(screen.queryAllByRole("alert").length).toBe(0);
});
