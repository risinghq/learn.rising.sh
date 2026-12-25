import { afterEach, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FeedbackForm } from "./feedback-form.jsx";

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
    for (const { resolve } of unanswered) resolve();
  });
  unanswered = [];
});

function start() {
  const requests = [];
  unanswered = requests;
  const send = (text) =>
    new Promise((resolve, reject) => {
      requests.push({ text, resolve, reject });
    });
  render(<FeedbackForm send={send} />);
  return { requests, user: userEvent.setup() };
}

const field = () => screen.getByLabelText("Message");
const button = () => screen.getByRole("button");
const said = (role) =>
  screen.queryAllByRole(role).map((element) => element.textContent);

test("1. the text is sent once, and the button waits", async () => {
  const { requests, user } = start();
  await user.type(field(), "I like the tabs");
  await user.click(button());
  expect(button().textContent).toBe("Sending…");
  expect(button().disabled).toBe(true);
  expect(requests.map(({ text }) => text)).toEqual(["I like the tabs"]);
});

test("2. when it arrived, the form says so and is empty", async () => {
  const { requests, user } = start();
  await user.type(field(), "I like the tabs");
  await user.click(button());
  await settle(() => requests[0].resolve());
  expect(said("status")).toEqual(["Thank you"]);
  expect(field().value).toBe("");
  expect(button().textContent).toBe("Send");
  expect(button().disabled).toBe(false);
});

test("3. when it failed, the text is still there", async () => {
  const { requests, user } = start();
  await user.type(field(), "I like the tabs");
  await user.click(button());
  await settle(() => requests[0].reject(new Error("no connection")));
  expect(said("alert")).toEqual(["Could not send: no connection"]);
  expect(said("status")).toEqual([]);
  expect(field().value).toBe("I like the tabs");
});

test("4. a second try can succeed", async () => {
  const { requests, user } = start();
  await user.type(field(), "I like the tabs");
  await user.click(button());
  await settle(() => requests[0].reject(new Error("no connection")));
  await user.click(button());
  expect(requests.length).toBe(2);
  expect(requests[1].text).toBe("I like the tabs");
  await settle(() => requests[1].resolve());
  expect(said("alert")).toEqual([]);
  expect(said("status")).toEqual(["Thank you"]);
  expect(field().value).toBe("");
});

test("5. a text of spaces is not sent", async () => {
  const { requests, user } = start();
  await user.type(field(), "   ");
  await user.click(button());
  expect(requests.length).toBe(0);
  expect(said("alert")).toEqual(["Write something first"]);
});
