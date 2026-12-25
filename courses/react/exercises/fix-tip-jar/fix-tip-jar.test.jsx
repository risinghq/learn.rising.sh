import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TipJar } from "./fix-tip-jar.jsx";

function total() {
  return screen.getByRole("status").textContent;
}

async function tip(user, amount) {
  await user.type(screen.getByLabelText("Tip"), `${amount}{Enter}`);
}

test("a tip of 5 makes the total 5", async () => {
  const user = userEvent.setup();
  render(<TipJar />);
  expect(total()).toBe("Total: 0");
  await tip(user, "5");
  expect(total()).toBe("Total: 5");
});

test("tips of 5 and 12 make 17", async () => {
  const user = userEvent.setup();
  render(<TipJar />);
  await tip(user, "5");
  await tip(user, "12");
  expect(total()).toBe("Total: 17");
});

test("a tip of 2.5 keeps its half", async () => {
  const user = userEvent.setup();
  render(<TipJar />);
  await tip(user, "5");
  await tip(user, "2.5");
  expect(total()).toBe("Total: 7.5");
});
