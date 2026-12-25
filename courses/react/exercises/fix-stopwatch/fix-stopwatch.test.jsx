import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Stopwatch } from "./fix-stopwatch.jsx";

let timers;
let spies;

beforeEach(() => {
  let lastId = 0;
  timers = new Map();
  spies = [
    spyOn(globalThis, "setInterval").mockImplementation((tick) => {
      timers.set(++lastId, tick);
      return lastId;
    }),
    spyOn(globalThis, "clearInterval").mockImplementation((id) => {
      timers.delete(id);
    }),
  ];
});

afterEach(() => spies.forEach((spy) => spy.mockRestore()));

function wait(count) {
  for (let i = 0; i < count; i++) {
    act(() => [...timers.values()].forEach((tick) => tick()));
  }
}

function press(name, within_ = screen) {
  fireEvent.click(within_.getByRole("button", { name }));
}

function seconds(within_ = screen) {
  return within_.getByLabelText("seconds").textContent;
}

test("Start counts the seconds", () => {
  render(<Stopwatch />);
  press("Start");
  wait(3);
  expect(seconds()).toBe("3");
});

test("Stop after three seconds stays at 3", () => {
  render(<Stopwatch />);
  press("Start");
  wait(3);
  press("Stop");
  wait(2);
  expect(seconds()).toBe("3");
});

test("Start after Stop goes on from there", () => {
  render(<Stopwatch />);
  press("Start");
  wait(3);
  press("Stop");
  press("Start");
  wait(2);
  expect(seconds()).toBe("5");
});

test("a second Start does not count twice as fast", () => {
  render(<Stopwatch />);
  press("Start");
  wait(1);
  press("Start");
  wait(2);
  expect(seconds()).toBe("3");
});

test("two stopwatches do not stop each other", () => {
  render(<Stopwatch />);
  const second = render(<Stopwatch />, {
    container: document.body.appendChild(document.createElement("div")),
  });
  const [first, other] = screen
    .getAllByRole("button", { name: "Start" })
    .map((button) => within(button.closest("section")));
  press("Start", first);
  press("Start", other);
  wait(1);
  press("Stop", first);
  wait(2);
  expect([seconds(first), seconds(other)]).toEqual(["1", "3"]);
  second.unmount();
});

test("leaving the screen stops the timer", () => {
  const { unmount } = render(<Stopwatch />);
  press("Start");
  wait(2);
  unmount();
  expect(`${timers.size} timers left`).toBe("0 timers left");
});
