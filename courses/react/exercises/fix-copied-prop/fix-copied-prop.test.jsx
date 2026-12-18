import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Menu } from "./fix-copied-prop.jsx";

const ITEMS = Object.freeze(
  [
    { id: 1, name: "Coffee", usd: 3 },
    { id: 2, name: "Bagel", usd: 2.5 },
  ].map(Object.freeze),
);

function prices() {
  return screen.getAllByRole("listitem").map((li) => li.textContent);
}

test("prices start in dollars", () => {
  render(<Menu items={ITEMS} />);
  expect(prices()).toEqual(["Coffee: 3.00 USD", "Bagel: 2.50 USD"]);
});

test("changing the currency converts every price", async () => {
  const user = userEvent.setup();
  render(<Menu items={ITEMS} />);
  await user.selectOptions(screen.getByLabelText("Currency"), "PEN");
  expect(prices()).toEqual(["Coffee: 11.25 PEN", "Bagel: 9.38 PEN"]);
  await user.selectOptions(screen.getByLabelText("Currency"), "EUR");
  expect(prices()).toEqual(["Coffee: 2.76 EUR", "Bagel: 2.30 EUR"]);
});

test("a new price from the parent shows at once", () => {
  const { rerender } = render(<Menu items={ITEMS} />);
  rerender(<Menu items={[{ id: 1, name: "Coffee", usd: 4 }]} />);
  expect(prices()).toEqual(["Coffee: 4.00 USD"]);
});
