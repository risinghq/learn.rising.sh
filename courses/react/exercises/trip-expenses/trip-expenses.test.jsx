import { beforeEach, expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Trip } from "./trip-expenses.jsx";

const PEOPLE = Object.freeze(["Ana", "Luis", "Mei"]);

beforeEach(() => localStorage.clear());

function start() {
  const user = userEvent.setup();
  const { unmount } = render(<Trip people={PEOPLE} />);
  return { user, unmount };
}

const field = (name) => screen.getByLabelText(name);
const button = (name) => screen.getByRole("button", { name });

function focused() {
  const name = ["What", "Paid by", "Amount"].find(
    (n) => field(n) === document.activeElement,
  );
  return name ?? "none of the fields";
}

function lines(name) {
  const list = screen.getByRole("list", { name });
  return within(list)
    .queryAllByRole("listitem")
    .map((item) => (item.querySelector("span") ?? item).textContent);
}

async function fill(user, { what, payer, amount }) {
  await user.clear(field("What"));
  if (what) await user.type(field("What"), what);
  if (payer) await user.selectOptions(field("Paid by"), payer);
  await user.clear(field("Amount"));
  if (amount) await user.type(field("Amount"), amount);
}

async function add(user, expense) {
  await fill(user, expense);
  await user.click(button("Add"));
}

test("1. a new trip has no expenses and nobody owes anything", () => {
  start();
  expect(lines("Expenses")).toEqual([]);
  expect(lines("Balances")).toEqual(["Ana 0.00", "Luis 0.00", "Mei 0.00"]);
});

test("2. Add puts the expense in the list", async () => {
  const { user } = start();
  await add(user, { what: "Taxi", payer: "Luis", amount: "30" });
  await add(user, { what: "Lunch", payer: "Ana", amount: "19.99" });
  expect(lines("Expenses")).toEqual([
    "Taxi: 30.00, paid by Luis",
    "Lunch: 19.99, paid by Ana",
  ]);
});

test("3. Enter adds too, then the form is empty with the focus on What", async () => {
  const { user } = start();
  await fill(user, { what: "Taxi", amount: "30" });
  await user.type(field("Amount"), "{Enter}");
  expect(lines("Expenses")).toEqual(["Taxi: 30.00, paid by Ana"]);
  expect(field("What").value).toBe("");
  expect(field("Amount").value).toBe("");
  expect(focused()).toBe("What");
});

test("4. an expense with no name is refused", async () => {
  const { user } = start();
  await add(user, { amount: "30" });
  expect(screen.getByRole("alert").textContent).toBe("Say what it was for");
  expect(focused()).toBe("What");
  expect(lines("Expenses")).toEqual([]);
});

test("5. an amount that is not above zero is refused", async () => {
  const { user } = start();
  for (const amount of ["", "0", "-5", "ten"]) {
    await add(user, { what: "Taxi", amount });
    expect(screen.getByRole("alert").textContent).toBe(
      "Enter an amount above zero",
    );
    expect(focused()).toBe("Amount");
  }
  expect(lines("Expenses")).toEqual([]);
});

test("6. the error leaves once an expense is added", async () => {
  const { user } = start();
  await add(user, { what: "Taxi" });
  await add(user, { what: "Taxi", amount: "30" });
  expect(screen.queryAllByRole("alert").length).toBe(0);
});

test("7. the balances split every expense between everyone", async () => {
  const { user } = start();
  await add(user, { what: "Taxi", payer: "Ana", amount: "30" });
  expect(lines("Balances")).toEqual([
    "Ana +20.00",
    "Luis -10.00",
    "Mei -10.00",
  ]);
  await add(user, { what: "Lunch", payer: "Luis", amount: "60" });
  expect(lines("Balances")).toEqual(["Ana 0.00", "Luis +30.00", "Mei -30.00"]);
});

test("8. a cent that does not divide goes to the first people", async () => {
  const { user } = start();
  await add(user, { what: "Water", payer: "Mei", amount: "0.05" });
  expect(lines("Balances")).toEqual(["Ana -0.02", "Luis -0.02", "Mei +0.04"]);
});

test("9. Delete removes one expense and its share", async () => {
  const { user } = start();
  await add(user, { what: "Taxi", payer: "Ana", amount: "30" });
  await add(user, { what: "Lunch", payer: "Luis", amount: "60" });
  await user.click(button("Delete Taxi"));
  expect(lines("Expenses")).toEqual(["Lunch: 60.00, paid by Luis"]);
  expect(lines("Balances")).toEqual([
    "Ana -20.00",
    "Luis +40.00",
    "Mei -20.00",
  ]);

  await add(user, { what: "Bus", payer: "Mei", amount: "3" });
  await user.click(button("Delete Bus"));
  expect(lines("Expenses")).toEqual(["Lunch: 60.00, paid by Luis"]);
});

test("10. Edit fills the form, and Save changes that expense in place", async () => {
  const { user } = start();
  await add(user, { what: "Taxi", payer: "Luis", amount: "30" });
  await add(user, { what: "Lunch", payer: "Ana", amount: "60" });
  await user.click(button("Edit Taxi"));
  expect(field("What").value).toBe("Taxi");
  expect(field("Paid by").value).toBe("Luis");
  expect(field("Amount").value).toBe("30.00");
  await fill(user, { what: "Bus", amount: "3" });
  await user.click(button("Save"));
  expect(lines("Expenses")).toEqual([
    "Bus: 3.00, paid by Luis",
    "Lunch: 60.00, paid by Ana",
  ]);
  expect(field("What").value).toBe("");
  expect(button("Add")).toBeTruthy();
});

test("11. editing another expense shows that one", async () => {
  const { user } = start();
  await add(user, { what: "Taxi", payer: "Luis", amount: "30" });
  await add(user, { what: "Lunch", payer: "Ana", amount: "60" });
  await user.click(button("Edit Taxi"));
  await user.click(button("Edit Lunch"));
  expect(field("What").value).toBe("Lunch");
  expect(field("Paid by").value).toBe("Ana");
  expect(field("Amount").value).toBe("60.00");
});

test("12. the expenses are still there after a reload", async () => {
  const first = start();
  await add(first.user, { what: "Taxi", payer: "Ana", amount: "30" });
  first.unmount();

  const second = start();
  expect(lines("Expenses")).toEqual(["Taxi: 30.00, paid by Ana"]);
  await add(second.user, { what: "Lunch", payer: "Ana", amount: "60" });
  await second.user.click(button("Delete Taxi"));
  expect(lines("Expenses")).toEqual(["Lunch: 60.00, paid by Ana"]);
});
