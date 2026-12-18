import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Playlist } from "./playlist.jsx";

function playlist() {
  return Object.freeze({
    title: "Road trip",
    songs: Object.freeze(["Africa", "Dreams", "Jolene"]),
  });
}

function songs() {
  return screen.getAllByRole("listitem").map((li) => li.firstChild.textContent);
}

test("it shows the title, the songs and the count", () => {
  render(<Playlist initial={playlist()} />);
  expect(screen.getByRole("heading").textContent).toBe("Road trip");
  expect(songs()).toEqual(["Africa", "Dreams", "Jolene"]);
  expect(screen.getByText("3 songs")).toBeTruthy();
});

test("editing the title renames it and keeps the songs", async () => {
  const user = userEvent.setup();
  render(<Playlist initial={playlist()} />);
  const title = screen.getByLabelText("Title");
  await user.clear(title);
  await user.type(title, "Late night");
  expect(screen.getByRole("heading").textContent).toBe("Late night");
  expect(songs()).toEqual(["Africa", "Dreams", "Jolene"]);
});

test("the first song cannot move up", () => {
  render(<Playlist initial={playlist()} />);
  expect(screen.getByRole("button", { name: "Move Africa up" }).disabled).toBe(
    true,
  );
});

test("moving a song up swaps it with the one above", async () => {
  const user = userEvent.setup();
  render(<Playlist initial={playlist()} />);
  await user.click(screen.getByRole("button", { name: "Move Jolene up" }));
  expect(songs()).toEqual(["Africa", "Jolene", "Dreams"]);
  await user.click(screen.getByRole("button", { name: "Move Jolene up" }));
  expect(songs()).toEqual(["Jolene", "Africa", "Dreams"]);
});

test("removing a song drops it and updates the count", async () => {
  const user = userEvent.setup();
  render(<Playlist initial={playlist()} />);
  await user.click(screen.getByRole("button", { name: "Remove Dreams" }));
  expect(songs()).toEqual(["Africa", "Jolene"]);
  expect(screen.getByText("2 songs")).toBeTruthy();
});

test("the playlist it was given stays the same", async () => {
  const user = userEvent.setup();
  const initial = playlist();
  render(<Playlist initial={initial} />);
  await user.click(screen.getByRole("button", { name: "Move Dreams up" }));
  await user.click(screen.getByRole("button", { name: "Remove Jolene" }));
  await user.type(screen.getByLabelText("Title"), "!");
  expect(initial).toEqual({
    title: "Road trip",
    songs: ["Africa", "Dreams", "Jolene"],
  });
});
