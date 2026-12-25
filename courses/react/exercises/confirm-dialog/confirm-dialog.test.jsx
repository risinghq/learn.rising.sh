import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { ConfirmDialog } from "./confirm-dialog.jsx";

let showModal;

beforeEach(() => {
  showModal = spyOn(HTMLDialogElement.prototype, "showModal");
});

afterEach(() => {
  showModal.mockRestore();
});

const dialog = () => document.querySelector("dialog");
const isOpen = () => dialog()?.open ?? false;
const button = (name) => screen.getByRole("button", { name });

function Page({ onDelete }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button onClick={() => setAsking(true)}>Delete</button>
      <output>{asking ? "asking" : "quiet"}</output>
      <ConfirmDialog
        open={asking}
        title="Delete this recipe?"
        onConfirm={onDelete}
        onClose={() => setAsking(false)}
      >
        You cannot get it back.
      </ConfirmDialog>
    </>
  );
}

async function start() {
  const user = userEvent.setup();
  const deleted = [];
  render(<Page onDelete={() => deleted.push("recipe")} />);
  expect(isOpen()).toBe(false);
  await user.click(button("Delete"));
  return { user, deleted };
}

const page = () => screen.getByRole("status").textContent;

test("1. the page opens the dialog as a modal", async () => {
  await start();
  expect(isOpen()).toBe(true);
  expect(showModal.mock.calls.length).toBeGreaterThan(0);
  expect(dialog().textContent).toContain("You cannot get it back.");
});

test("2. the title names the dialog", async () => {
  await start();
  const id = dialog().getAttribute("aria-labelledby");
  expect(document.getElementById(id)?.textContent).toBe("Delete this recipe?");
});

test("3. Cancel closes it and confirms nothing", async () => {
  const { user, deleted } = await start();
  await user.click(button("Cancel"));
  expect(isOpen()).toBe(false);
  expect(page()).toBe("quiet");
  expect(deleted).toEqual([]);
});

test("4. Confirm confirms once and closes it", async () => {
  const { user, deleted } = await start();
  await user.click(button("Confirm"));
  expect(deleted).toEqual(["recipe"]);
  expect(isOpen()).toBe(false);
  expect(page()).toBe("quiet");
});

test("5. after Escape it can open again", async () => {
  const { user } = await start();
  act(() => dialog().close());
  expect(page()).toBe("quiet");
  await user.click(button("Delete"));
  expect(isOpen()).toBe(true);
});

test("6. the page can close it", () => {
  const props = { title: "Leave?", onConfirm() {}, onClose() {} };
  const { rerender } = render(<ConfirmDialog open {...props} />);
  expect(isOpen()).toBe(true);
  rerender(<ConfirmDialog open={false} {...props} />);
  expect(isOpen()).toBe(false);
});
