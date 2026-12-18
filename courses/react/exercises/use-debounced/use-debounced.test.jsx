import { expect, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import { useDebounced } from "./use-debounced.jsx";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

function Search({ query, delay, seen = [] }) {
  const settled = useDebounced(query, delay);
  if (seen.at(-1) !== settled) seen.push(settled);
  return <p>{settled}</p>;
}

function shown() {
  return screen.getByRole("paragraph").textContent;
}

test("the first value shows at once", () => {
  render(<Search query="milk" delay={1000} />);
  expect(shown()).toBe("milk");
});

test("a new value waits for the delay", async () => {
  const { rerender } = render(<Search query="" delay={200} />);
  rerender(<Search query="milk" delay={200} />);
  await wait(20);
  expect(shown()).toBe("");
  await waitFor(() => expect(shown()).toBe("milk"));
});

test("fast typing settles once, on the last value", async () => {
  const seen = [];
  const { rerender } = render(<Search query="" delay={150} seen={seen} />);
  for (const query of ["m", "mi", "mil", "milk"]) {
    rerender(<Search query={query} delay={150} seen={seen} />);
    await wait(5);
  }
  await waitFor(() => expect(shown()).toBe("milk"));
  await wait(200);
  expect(seen).toEqual(["", "milk"]);
});

test("a value typed after the first one settles too", async () => {
  const { rerender } = render(<Search query="" delay={20} />);
  rerender(<Search query="milk" delay={20} />);
  await waitFor(() => expect(shown()).toBe("milk"));
  rerender(<Search query="eggs" delay={20} />);
  await waitFor(() => expect(shown()).toBe("eggs"));
});

test("a shorter delay applies to the value waiting now", async () => {
  const { rerender } = render(<Search query="" delay={100000} />);
  rerender(<Search query="milk" delay={100000} />);
  rerender(<Search query="milk" delay={10} />);
  await waitFor(() => expect(shown()).toBe("milk"));
});
