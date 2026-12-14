import { expect, spyOn, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterList } from "./filter-list.jsx";

const languages = [
  { id: 1, name: "Python" },
  { id: 2, name: "Julia" },
  { id: 3, name: "JavaScript" },
  { id: 4, name: "Rust" },
];

const errors = spyOn(console, "error");

function names() {
  return screen.queryAllByRole("listitem").map((li) => li.textContent);
}

async function type(text) {
  await userEvent.setup().type(screen.getByLabelText("Filter"), text);
}

test("an empty filter shows every item in order", () => {
  render(<FilterList items={languages} />);
  expect(names()).toEqual(["Python", "Julia", "JavaScript", "Rust"]);
});

test("typing keeps only the names that contain the text", async () => {
  render(<FilterList items={languages} />);
  await type("ja");
  expect(names()).toEqual(["JavaScript"]);
});

test("the filter ignores case", async () => {
  render(<FilterList items={languages} />);
  await type("JU");
  expect(names()).toEqual(["Julia"]);
});

test("a filter that matches nothing says No matches", async () => {
  render(<FilterList items={languages} />);
  await type("cobol");
  expect(names()).toEqual([]);
  expect(screen.getByText("No matches")).toBeDefined();
});

test("React raises no key warning", () => {
  render(<FilterList items={languages} />);
  const warnings = errors.mock.calls.map((call) => String(call[0]));
  expect(warnings.filter((w) => w.includes("key"))).toEqual([]);
});
