import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Todos, todoReducer } from "./todos.jsx";

function frozen(todos) {
  return Object.freeze(todos.map((todo) => Object.freeze({ ...todo })));
}

const list = frozen([
  { id: 1, text: "Read", done: false },
  { id: 4, text: "Write", done: true },
]);

test("add appends a todo that is not done", () => {
  expect(todoReducer(list, { type: "add", text: "Test" })).toEqual([
    ...list,
    { id: 5, text: "Test", done: false },
  ]);
});

test("the first todo gets id 1", () => {
  expect(todoReducer(frozen([]), { type: "add", text: "First" })).toEqual([
    { id: 1, text: "First", done: false },
  ]);
});

test("toggle flips only the todo with that id", () => {
  expect(todoReducer(list, { type: "toggle", id: 1 })).toEqual([
    { id: 1, text: "Read", done: true },
    { id: 4, text: "Write", done: true },
  ]);
  expect(todoReducer(list, { type: "toggle", id: 4 })[1].done).toBe(false);
});

test("remove drops the todo with that id", () => {
  expect(todoReducer(list, { type: "remove", id: 1 })).toEqual([
    { id: 4, text: "Write", done: true },
  ]);
});

test("an unknown action returns the list", () => {
  expect(todoReducer(list, { type: "clear" })).toBe(list);
});

test("the list on screen follows the actions", async () => {
  const user = userEvent.setup();
  render(<Todos />);
  await user.type(screen.getByLabelText("New todo"), "Read");
  await user.click(screen.getByRole("button", { name: "Add" }));
  await user.type(screen.getByLabelText("New todo"), "Write");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(screen.getByText("2 left")).toBeDefined();
  await user.click(screen.getByLabelText("Read"));
  expect(screen.getByText("1 left")).toBeDefined();
  await user.click(screen.getByRole("button", { name: "Remove Write" }));
  expect(screen.queryByText("Write")).toBeNull();
  expect(screen.getByText("0 left")).toBeDefined();
});
