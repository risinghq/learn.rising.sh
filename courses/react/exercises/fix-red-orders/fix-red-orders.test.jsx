import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Order } from "./fix-red-orders.jsx";

function classOf(order) {
  render(<ul>{order}</ul>);
  return screen.getByRole("listitem").className;
}

test("a new order is framed and green", () => {
  expect(classOf(<Order dish="Soup" minutes={1} />)).toBe("order order-new");
});

test("a late order is framed and red", () => {
  expect(classOf(<Order dish="Soup" minutes={35} />)).toBe("order order-late");
});

test("an order is late from minute 20", () => {
  expect(classOf(<Order dish="Soup" minutes={20} />)).toBe("order order-late");
});

test("a class from outside comes last", () => {
  expect(classOf(<Order dish="Soup" minutes={1} className="wide" />)).toBe(
    "order order-new wide",
  );
});
