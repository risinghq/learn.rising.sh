import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ErrorBoundary } from "./error-boundary.jsx";

const MESSAGE = "Could not load the album";

let consoleError;

// React reports each caught error in the console, which would fill the results.
beforeEach(() => {
  consoleError = spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
});

function Album({ server }) {
  if (server.down) throw new Error("offline");
  return <h2>Blue</h2>;
}

function Page({ server, onRetry }) {
  return (
    <>
      <h1>Music</h1>
      <ErrorBoundary message={MESSAGE} onRetry={onRetry}>
        <Album server={server} />
      </ErrorBoundary>
    </>
  );
}

const titles = () =>
  screen.queryAllByRole("heading").map((heading) => heading.textContent);
const alerts = () =>
  screen
    .queryAllByRole("alert")
    .map((alert) => alert.textContent.includes(MESSAGE));
const tryAgain = () => screen.getByRole("button", { name: "Try again" });

test("1. children that work are shown", () => {
  render(<Page server={{ down: false }} />);
  expect(titles()).toEqual(["Music", "Blue"]);
  expect(alerts()).toEqual([]);
});

test("2. when a child fails, the message takes its place", () => {
  render(<Page server={{ down: true }} />);
  expect(titles()).toEqual(["Music"]);
  expect(alerts()).toEqual([true]);
});

test("3. Try again renders the children again", async () => {
  const user = userEvent.setup();
  const server = { down: true };
  render(<Page server={server} />);
  server.down = false;
  await user.click(tryAgain());
  expect(titles()).toEqual(["Music", "Blue"]);
  expect(alerts()).toEqual([]);
});

test("4. onRetry runs before the children render", async () => {
  const user = userEvent.setup();
  const server = { down: true };
  render(<Page server={server} onRetry={() => (server.down = false)} />);
  await user.click(tryAgain());
  expect(titles()).toEqual(["Music", "Blue"]);
});

test("5. children that fail again bring the message back", async () => {
  const user = userEvent.setup();
  let tries = 0;
  render(<Page server={{ down: true }} onRetry={() => (tries += 1)} />);
  await user.click(tryAgain());
  await user.click(tryAgain());
  expect(tries).toBe(2);
  expect(alerts()).toEqual([true]);
});
