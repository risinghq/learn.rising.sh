import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Inbox } from "./fix-chat-draft.jsx";

const ANA = Object.freeze({
  id: "ana",
  name: "Ana",
  messages: Object.freeze(["How was the meeting?"]),
});
const RUIZ = Object.freeze({
  id: "ruiz",
  name: "Dr. Ruiz",
  messages: Object.freeze(["Send me the report."]),
});
const PEOPLE = Object.freeze([ANA, RUIZ]);

function box() {
  return screen.getByLabelText("Message");
}

function quoted() {
  return document.querySelector("blockquote")?.textContent ?? "nothing";
}

function open(user, name) {
  return user.click(screen.getByRole("button", { name }));
}

test("the box is empty when you open another chat", async () => {
  const user = userEvent.setup();
  render(<Inbox people={PEOPLE} onSend={() => {}} />);
  await user.type(box(), "My boss is");
  await open(user, "Dr. Ruiz");
  expect(screen.getByRole("heading").textContent).toBe("Dr. Ruiz");
  expect(box().value).toBe("");
});

test("a quote from Ana does not follow you to Dr. Ruiz", async () => {
  const user = userEvent.setup();
  render(<Inbox people={PEOPLE} onSend={() => {}} />);
  await user.click(screen.getByRole("button", { name: "Reply" }));
  expect(quoted()).toBe("How was the meeting?");
  await open(user, "Dr. Ruiz");
  expect(quoted()).toBe("nothing");
});

test("a message that arrives while you type leaves your draft alone", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Inbox people={PEOPLE} onSend={() => {}} />);
  await user.type(box(), "My boss is");
  const ana = { ...ANA, messages: [...ANA.messages, "Are you there?"] };
  rerender(<Inbox people={[ana, RUIZ]} onSend={() => {}} />);
  expect(screen.getByText("Are you there?")).toBeTruthy();
  expect(box().value).toBe("My boss is");
});

test("Send sends the text and its quote to the open chat", async () => {
  const user = userEvent.setup();
  const sent = [];
  render(<Inbox people={PEOPLE} onSend={(message) => sent.push(message)} />);
  await open(user, "Dr. Ruiz");
  await user.click(screen.getByRole("button", { name: "Reply" }));
  await user.type(box(), "Here it is");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(sent).toEqual([
    { to: "ruiz", text: "Here it is", quote: "Send me the report." },
  ]);
  expect(box().value).toBe("");
});
