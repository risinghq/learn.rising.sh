import { expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AlbumBrowser } from "./album-browser.jsx";

const ALBUMS = Object.freeze([
  { id: 1, title: "Blue" },
  { id: 2, title: "Hejira" },
  { id: 3, title: "Clouds" },
]);
const SONGS = Object.freeze({
  1: ["Carey", "River"],
  2: ["Coyote"],
  3: ["Chelsea Morning"],
});

const tick = () => new Promise((done) => setTimeout(done, 0));

function server() {
  const requests = new Map();

  function loadAlbum(id) {
    if (!requests.has(id)) {
      const request = {};
      request.promise = new Promise((resolve) => {
        request.resolve = resolve;
      });
      requests.set(id, request);
    }
    return requests.get(id).promise;
  }

  const answer = (id) =>
    act(async () => {
      requests.get(id)?.resolve({ songs: SONGS[id] });
      await tick();
    });

  return { loadAlbum, answer };
}

async function start() {
  const { loadAlbum, answer } = server();
  await act(async () => {
    render(<AlbumBrowser albums={ALBUMS} loadAlbum={loadAlbum} />);
  });
  return { answer, user: userEvent.setup() };
}

const button = (name) => screen.getByRole("button", { name });
// React drops the work of a component that waits for a promise unless `act` is awaited.
const click = (user, name) => act(() => user.click(button(name)));

const busy = () =>
  document.querySelector("[aria-busy]")?.getAttribute("aria-busy");
const loading = () => screen.queryAllByText("Loading…").length;

const songs = () =>
  screen.queryAllByRole("listitem").map((item) => item.textContent);

function pressed() {
  return screen
    .getAllByRole("button")
    .filter((element) => element.getAttribute("aria-pressed") === "true")
    .map((element) => element.textContent);
}

test("1. the first album loads and appears", async () => {
  const { answer } = await start();
  expect(loading()).toBe(1);
  await answer(1);
  expect(loading()).toBe(0);
  expect(songs()).toEqual(["Carey", "River"]);
  expect(pressed()).toEqual(["Blue"]);
  expect(busy()).toBe("false");
});

test("2. the old songs stay while the next album loads", async () => {
  const { answer, user } = await start();
  await answer(1);
  await click(user, "Hejira");
  expect(loading()).toBe(0);
  expect(songs()).toEqual(["Carey", "River"]);
  expect(pressed()).toEqual(["Blue"]);
  expect(busy()).toBe("true");
});

test("3. the next album takes their place", async () => {
  const { answer, user } = await start();
  await answer(1);
  await click(user, "Hejira");
  await answer(2);
  expect(songs()).toEqual(["Coyote"]);
  expect(pressed()).toEqual(["Hejira"]);
  expect(busy()).toBe("false");
});

test("4. after two clicks, the last one wins", async () => {
  const { answer, user } = await start();
  await answer(1);
  await click(user, "Hejira");
  await click(user, "Clouds");
  await answer(3);
  await answer(2);
  expect(songs()).toEqual(["Chelsea Morning"]);
  expect(pressed()).toEqual(["Clouds"]);
});

test("5. an album that is already there opens at once", async () => {
  const { answer, user } = await start();
  await answer(1);
  await click(user, "Hejira");
  await answer(2);
  await click(user, "Blue");
  expect(songs()).toEqual(["Carey", "River"]);
});
