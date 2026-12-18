import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Leaderboard } from "./leaderboard.jsx";

function players() {
  return Object.freeze(
    [
      { id: 1, name: "Linus", score: 0 },
      { id: 2, name: "Alan", score: 12 },
      { id: 3, name: "Grace", score: 30 },
      { id: 4, name: "Ada", score: 12 },
      { id: 5, name: "Barbara", score: 0 },
    ].map(Object.freeze),
  );
}

function rows() {
  return screen.getAllByRole("listitem").map((li) => li.textContent);
}

test("it sorts by score, highest first, ties by name", () => {
  render(<Leaderboard players={players()} />);
  expect(rows()).toEqual([
    "Grace: 30",
    "Ada: 12",
    "Alan: 12",
    "Barbara: 0",
    "Linus: 0",
  ]);
  expect(screen.getByText("Showing 5 of 5")).toBeTruthy();
});

test("it sorts by name", async () => {
  const user = userEvent.setup();
  render(<Leaderboard players={players()} />);
  await user.selectOptions(screen.getByLabelText("Sort by"), "name");
  expect(rows()).toEqual([
    "Ada: 12",
    "Alan: 12",
    "Barbara: 0",
    "Grace: 30",
    "Linus: 0",
  ]);
});

test("it hides players with no points and counts the rest", async () => {
  const user = userEvent.setup();
  render(<Leaderboard players={players()} />);
  await user.click(screen.getByLabelText("Hide players with no points"));
  expect(rows()).toEqual(["Grace: 30", "Ada: 12", "Alan: 12"]);
  expect(screen.getByText("Showing 3 of 5")).toBeTruthy();
});

test("hiding and sorting work together", async () => {
  const user = userEvent.setup();
  render(<Leaderboard players={players()} />);
  await user.click(screen.getByLabelText("Hide players with no points"));
  await user.selectOptions(screen.getByLabelText("Sort by"), "name");
  expect(rows()).toEqual(["Ada: 12", "Alan: 12", "Grace: 30"]);
  await user.click(screen.getByLabelText("Hide players with no points"));
  expect(screen.getByText("Showing 5 of 5")).toBeTruthy();
});

test("a new list of players shows at once", () => {
  const { rerender } = render(<Leaderboard players={players()} />);
  rerender(<Leaderboard players={players().slice(0, 2)} />);
  expect(rows()).toEqual(["Alan: 12", "Linus: 0"]);
  expect(screen.getByText("Showing 2 of 2")).toBeTruthy();
});
