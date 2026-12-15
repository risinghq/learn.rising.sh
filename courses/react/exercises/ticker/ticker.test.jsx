import { expect, spyOn, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import { Ticker } from "./ticker.jsx";

function ticks() {
  return Number(screen.getByLabelText("ticks").textContent);
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

test("the count starts at 0", () => {
  render(<Ticker interval={1000} />);
  expect(ticks()).toBe(0);
});

test("the count goes up on its own", async () => {
  render(<Ticker interval={5} />);
  await waitFor(() => expect(ticks()).toBeGreaterThanOrEqual(3));
});

test("unmounting clears the timer", () => {
  const clear = spyOn(globalThis, "clearInterval");
  const { unmount } = render(<Ticker interval={1000} />);
  const before = clear.mock.calls.length;
  unmount();
  expect(clear.mock.calls.length).toBe(before + 1);
  clear.mockRestore();
});

test("a longer interval slows the count down", async () => {
  const { rerender } = render(<Ticker interval={5} />);
  await waitFor(() => expect(ticks()).toBeGreaterThanOrEqual(2));
  rerender(<Ticker interval={100000} />);
  const frozen = ticks();
  await wait(60);
  expect(ticks()).toBe(frozen);
});
