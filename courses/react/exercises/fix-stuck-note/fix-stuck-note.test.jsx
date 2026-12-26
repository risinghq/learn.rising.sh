import { afterEach, beforeEach, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Note } from "./fix-stuck-note.jsx";

const realMatchMedia = window.matchMedia;
let gone;

function askForReducedMotion(reduced) {
  window.matchMedia = (query) => ({
    matches: reduced === /reduced-motion:\s*reduce/.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
}

function show() {
  render(<Note text="Saved" onGone={() => (gone += 1)} />);
  return {
    note: screen.getByRole("status"),
    button: screen.getByRole("button", { name: "Dismiss" }),
  };
}

beforeEach(() => {
  gone = 0;
  askForReducedMotion(false);
});

afterEach(() => {
  window.matchMedia = realMatchMedia;
});

test("Dismiss fades the note, and it goes when the fade ends", () => {
  const { note, button } = show();

  fireEvent.click(button);
  expect(note.classList.contains("leaving")).toBe(true);
  expect(gone).toBe(0);

  fireEvent.transitionEnd(note);
  expect(gone).toBe(1);
});

test("pointing at the button does not remove the note", () => {
  const { button } = show();

  fireEvent.transitionEnd(button);
  expect(gone).toBe(0);
});

test("the button's transition does not cut the fade short", () => {
  const { note, button } = show();

  fireEvent.click(button);
  fireEvent.transitionEnd(button);
  expect(gone).toBe(0);

  fireEvent.transitionEnd(note);
  expect(gone).toBe(1);
});

test("a transition of the note before Dismiss does not remove it", () => {
  const { note } = show();

  fireEvent.transitionEnd(note);
  expect(gone).toBe(0);
});

test("with reduced motion, Dismiss removes the note at once", () => {
  askForReducedMotion(true);
  const { button } = show();
  expect(gone).toBe(0);

  fireEvent.click(button);
  expect(gone).toBe(1);
});
