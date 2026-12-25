import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider, useToast } from "./toasts.jsx";

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

function ShowButton({ text }) {
  const showToast = useToast();
  return <button onClick={() => showToast(text)}>{text}</button>;
}

function start(duration) {
  render(
    <ToastProvider duration={duration}>
      <ShowButton text="Saved" />
      <ShowButton text="Sent" />
    </ToastProvider>,
  );
}

const show = (text) =>
  fireEvent.click(screen.getByRole("button", { name: text }));
const pass = (ms) => act(() => jest.advanceTimersByTime(ms));
const section = () => screen.getByRole("region", { name: "Messages" });
const toasts = () => [...section().querySelectorAll(".toast")];
const dismissButtons = () => screen.getAllByRole("button", { name: "Dismiss" });

function texts() {
  return toasts().map((toast) => toast.textContent.match(/Saved|Sent/)?.[0]);
}

test("1. the empty section is at the end of the body", () => {
  start();
  expect(section().getAttribute("aria-live")).toBe("polite");
  expect(section().parentElement.tagName).toBe("BODY");
  expect(texts()).toEqual([]);
});

test("2. messages appear in order", () => {
  start();
  show("Saved");
  show("Sent");
  expect(texts()).toEqual(["Saved", "Sent"]);
});

test("3. a message leaves after its duration", () => {
  start(2000);
  show("Saved");
  pass(1999);
  expect(texts()).toEqual(["Saved"]);
  pass(1);
  expect(texts()).toEqual([]);
});

test("4. without a duration, a message stays five seconds", () => {
  start();
  show("Saved");
  pass(4999);
  expect(texts()).toEqual(["Saved"]);
  pass(1);
  expect(texts()).toEqual([]);
});

test("5. a new message gives the others no extra time", () => {
  start(5000);
  show("Saved");
  pass(3000);
  show("Sent");
  pass(2000);
  expect(texts()).toEqual(["Sent"]);
});

test("6. Dismiss removes one message", () => {
  start();
  show("Saved");
  show("Sent");
  show("Saved");
  fireEvent.click(dismissButtons()[0]);
  expect(texts()).toEqual(["Sent", "Saved"]);
});

test("7. a message waits while the pointer is over it", () => {
  start(5000);
  show("Saved");
  pass(4000);
  fireEvent.mouseEnter(toasts()[0]);
  pass(60000);
  expect(texts()).toEqual(["Saved"]);
  fireEvent.mouseLeave(toasts()[0]);
  pass(4999);
  expect(texts()).toEqual(["Saved"]);
  pass(1);
  expect(texts()).toEqual([]);
});

test("8. a message waits while the focus is inside it", () => {
  start(5000);
  show("Saved");
  act(() => dismissButtons()[0].focus());
  pass(60000);
  expect(texts()).toEqual(["Saved"]);
  act(() => dismissButtons()[0].blur());
  pass(5000);
  expect(texts()).toEqual([]);
});
