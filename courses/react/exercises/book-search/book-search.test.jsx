import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { BookSearch } from "./book-search.jsx";

const PAUSE = 10;
const DUNE = { id: "OL1", title: "Dune", author: "Frank Herbert" };
const EMMA = { id: "OL2", title: "Emma", author: "Jane Austen" };

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

let consoleError;
let unmount;

// React reports each caught error in the console, which would fill the results.
beforeEach(() => {
  localStorage.clear();
  consoleError = spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

function open() {
  const requests = [];
  const searchBooks = (text) =>
    new Promise((resolve, reject) => {
      requests.push({ text, resolve, reject });
    });
  ({ unmount } = render(
    <BookSearch searchBooks={searchBooks} pause={PAUSE} />,
  ));

  return {
    asked: () => requests.map(({ text }) => text),
    answer: (i, found) => settle(() => requests[i].resolve(found)),
    fail: (i) => settle(() => requests[i].reject(new Error("offline"))),
  };
}

// React drops the work of a component that waits for a promise unless `act` is awaited.
const settle = (work) =>
  act(async () => {
    work();
    await wait(PAUSE * 3);
  });

const field = () => screen.getByLabelText("Search books");
const type = (text) => fireEvent.change(field(), { target: { value: text } });
const search = (text) => settle(() => type(text));
const click = (name) =>
  settle(() => fireEvent.click(screen.getByRole("button", { name })));

const says = (text) => screen.queryByText(text) !== null;
const pressed = (name) =>
  screen.getByRole("button", { name }).getAttribute("aria-pressed");
const alerts = () => screen.queryAllByRole("alert").length;

function books(name) {
  const list = screen.queryByRole("list", { name });
  if (list === null) return [];
  return within(list)
    .queryAllByRole("listitem")
    .map((item) => item.querySelector("span").textContent);
}

/** Whether the element around the results is marked as busy. */
const busy = () =>
  screen
    .getByRole("list", { name: "Results" })
    .closest("[aria-busy]")
    ?.getAttribute("aria-busy");

test("1. an empty field asks nothing", async () => {
  const { asked } = open();
  await search("   ");
  expect(asked()).toEqual([]);
  expect(says("Type a title or an author")).toBe(true);
});

test("2. the search waits until the typing stops", async () => {
  const { asked } = open();
  for (const text of ["d", "du", "dun", " dune "]) type(text);
  expect(asked()).toEqual([]);
  await settle(() => {});
  expect(asked()).toEqual(["dune"]);
  expect(says("Searching…")).toBe(true);
});

test("3. the answer replaces Searching…", async () => {
  const { answer } = open();
  await search("dune");
  await answer(0, [DUNE, EMMA]);
  expect(books("Results")).toEqual([
    "Dune, Frank Herbert",
    "Emma, Jane Austen",
  ]);
  expect(says("Searching…")).toBe(false);
  expect(busy()).toBe("false");
});

test("4. the old results stay during the next search", async () => {
  const { answer } = open();
  await search("dune");
  await answer(0, [DUNE]);
  await search("emma");
  expect(books("Results")).toEqual(["Dune, Frank Herbert"]);
  expect(says("Searching…")).toBe(false);
  expect(busy()).toBe("true");
  await answer(1, [EMMA]);
  expect(books("Results")).toEqual(["Emma, Jane Austen"]);
  expect(busy()).toBe("false");
});

test("5. an older answer that arrives later changes nothing", async () => {
  const { answer } = open();
  await search("dune");
  await search("emma");
  await answer(1, [EMMA]);
  await answer(0, [DUNE]);
  expect(books("Results")).toEqual(["Emma, Jane Austen"]);
});

test("6. a search without books says so", async () => {
  const { answer } = open();
  await search("xyzzy");
  await answer(0, []);
  expect(says("No books found for “xyzzy”")).toBe(true);
});

test("7. a search that has its answer is not sent again", async () => {
  const { answer, asked } = open();
  await search("dune");
  await answer(0, [DUNE]);
  await search("emma");
  await answer(1, [EMMA]);
  await search("dune");
  expect(books("Results")).toEqual(["Dune, Frank Herbert"]);
  expect(asked()).toEqual(["dune", "emma"]);
});

test("8. after a failure, Try again sends the search once more", async () => {
  const { answer, asked, fail } = open();
  await search("dune");
  await fail(0);
  expect(says("The search did not work")).toBe(true);
  expect(alerts()).toBe(1);
  expect(field().value).toBe("dune");
  await click("Try again");
  expect(asked()).toEqual(["dune", "dune"]);
  await answer(1, [DUNE]);
  expect(alerts()).toBe(0);
  expect(books("Results")).toEqual(["Dune, Frank Herbert"]);
});

test("9. after a failure, another search works", async () => {
  const { answer, asked, fail } = open();
  await search("dune");
  await fail(0);
  await search("emma");
  expect(asked()).toEqual(["dune", "emma"]);
  await answer(1, [EMMA]);
  expect(alerts()).toBe(0);
  expect(books("Results")).toEqual(["Emma, Jane Austen"]);
});

test("10. a book goes on the reading list and off it", async () => {
  const { answer } = open();
  await search("books");
  await answer(0, [DUNE, EMMA]);
  await click("Save Dune");
  await click("Save Emma");
  expect(books("Reading list")).toEqual([
    "Dune, Frank Herbert",
    "Emma, Jane Austen",
  ]);
  expect(pressed("Save Dune")).toBe("true");
  await click("Remove Dune");
  expect(books("Reading list")).toEqual(["Emma, Jane Austen"]);
  expect(pressed("Save Dune")).toBe("false");
  await click("Save Emma");
  expect(books("Reading list")).toEqual([]);
});

test("11. the reading list outlives the results and a reload", async () => {
  const { answer } = open();
  await search("dune");
  await answer(0, [DUNE]);
  await click("Save Dune");
  await search("emma");
  await answer(1, [EMMA]);
  expect(books("Reading list")).toEqual(["Dune, Frank Herbert"]);
  unmount();
  open();
  expect(books("Reading list")).toEqual(["Dune, Frank Herbert"]);
});
