import { afterEach, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LikeButton } from "./like-button.jsx";

const tick = () => new Promise((done) => setTimeout(done, 0));

const settle = (answer) =>
  act(async () => {
    answer();
    await tick();
  });

let unanswered = [];

// React finishes no action while another one is open, so a test must not leave one behind.
afterEach(async () => {
  await settle(() => {
    for (const { resolve } of unanswered) resolve({ liked: false, likes: 0 });
  });
  unanswered = [];
});

function start(initial = { liked: false, likes: 4 }) {
  const requests = [];
  unanswered = requests;
  const save = (liked) =>
    new Promise((resolve, reject) => {
      requests.push({ liked, resolve, reject });
    });
  render(<LikeButton initial={initial} save={save} />);
  return { requests, user: userEvent.setup() };
}

const button = () => screen.getByRole("button");

function shown() {
  const state = button().getAttribute("aria-pressed") === "true";
  return `${button().textContent}${state ? ", pressed" : ""}`;
}

const alerts = () =>
  screen.queryAllByRole("alert").map((alert) => alert.textContent);

test("1. a click shows at once", async () => {
  const { requests, user } = start();
  expect(shown()).toBe("Like (4)");
  await user.click(button());
  expect(shown()).toBe("Like (5), pressed");
  expect(requests.map(({ liked }) => liked)).toEqual([true]);
});

test("2. a like can be taken back", async () => {
  const { requests, user } = start({ liked: true, likes: 5 });
  await user.click(button());
  expect(shown()).toBe("Like (4)");
  expect(requests.map(({ liked }) => liked)).toEqual([false]);
});

test("3. the button ends on the server's answer", async () => {
  const { requests, user } = start();
  await user.click(button());
  await settle(() => requests[0].resolve({ liked: true, likes: 9 }));
  expect(shown()).toBe("Like (9), pressed");
});

test("4. after a failure it goes back and says so", async () => {
  const { requests, user } = start();
  await user.click(button());
  await settle(() => requests[0].reject(new Error("offline")));
  expect(shown()).toBe("Like (4)");
  expect(alerts()).toEqual(["Could not save your like"]);
});

test("5. the next click removes the message", async () => {
  const { requests, user } = start();
  await user.click(button());
  await settle(() => requests[0].reject(new Error("offline")));
  await user.click(button());
  expect(alerts()).toEqual([]);
  expect(shown()).toBe("Like (5), pressed");
});

test("6. a second click turns around what the button shows", async () => {
  const { requests, user } = start();
  await user.click(button());
  await user.click(button());
  expect(shown()).toBe("Like (4)");
  expect(requests.map(({ liked }) => liked)).toEqual([true, false]);
  await settle(() => requests[0].resolve({ liked: true, likes: 5 }));
  await settle(() => requests[1].resolve({ liked: false, likes: 4 }));
  expect(shown()).toBe("Like (4)");
});
