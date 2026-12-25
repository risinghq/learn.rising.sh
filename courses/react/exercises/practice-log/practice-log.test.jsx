import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { PracticeLog } from "./practice-log.jsx";

const TODAY = "2026-03-02";

function log(...minutes) {
  const days = minutes.map((value, i) => ({
    date: `2026-03-0${i + 1}`,
    minutes: value,
  }));
  render(<PracticeLog days={days} today={TODAY} />);
  return screen.getAllByRole("listitem");
}

function levels(...minutes) {
  return log(...minutes)
    .map((day) => day.style.getPropertyValue("--level"))
    .join(" ");
}

test("1. each day says its date and its minutes", () => {
  expect(log(40, 0).map((day) => day.textContent)).toEqual([
    "2026-03-01: 40 minutes",
    "2026-03-02: 0 minutes",
  ]);
});

test("2. one minute is not one minutes", () => {
  expect(log(1)[0].textContent).toBe("2026-03-01: 1 minute");
});

test("3. a day without practice is level 0", () => {
  expect(levels(0)).toBe("0");
});

test("4. 1, 15, 16, 30, 31 and 45 minutes are levels 1, 1, 2, 2, 3 and 3", () => {
  expect(levels(1, 15, 16, 30, 31, 45)).toBe("1 1 2 2 3 3");
});

test("5. 46 minutes and 5 hours are both level 4", () => {
  expect(levels(46, 300)).toBe("4 4");
});

test("6. only today is marked as the current date", () => {
  const marks = log(10, 20, 30).map((day) => day.getAttribute("aria-current"));
  expect(marks).toEqual([null, "date", null]);
});

test("7. the list and the days have the classes the stylesheet uses", () => {
  const [day] = log(10);
  expect(screen.getByRole("list").className).toBe("log");
  expect(day.className).toBe("day");
});
