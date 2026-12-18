import { expect, spyOn, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Shop, useUser } from "./fix-context-value.jsx";

function Badge({ renders }) {
  renders.count += 1;
  return <p>{useUser().name}</p>;
}

function Rename({ to }) {
  const { rename } = useUser();
  return <button onClick={() => rename(to)}>Rename</button>;
}

function cart() {
  return screen.getByRole("button", { name: /Cart/ });
}

test("readers see the name", () => {
  render(
    <Shop>
      <Badge renders={{ count: 0 }} />
    </Shop>,
  );
  expect(screen.getByRole("paragraph").textContent).toBe("Ana");
});

test("the cart counts clicks", async () => {
  const user = userEvent.setup();
  render(<Shop />);
  await user.click(cart());
  await user.click(cart());
  expect(cart().textContent).toBe("Cart: 2");
});

test("a cart click renders no reader of the user", async () => {
  const user = userEvent.setup();
  const renders = { count: 0 };
  render(
    <Shop>
      <Badge renders={renders} />
    </Shop>,
  );
  await user.click(cart());
  await user.click(cart());
  expect(renders.count).toBe(1);
});

test("a rename reaches every reader", async () => {
  const user = userEvent.setup();
  render(
    <Shop>
      <Badge renders={{ count: 0 }} />
      <Badge renders={{ count: 0 }} />
      <Rename to="Luz" />
    </Shop>,
  );
  await user.click(screen.getByRole("button", { name: "Rename" }));
  const names = screen.getAllByRole("paragraph").map((p) => p.textContent);
  expect(names).toEqual(["Luz", "Luz"]);
});

test("rename still trims and works after cart clicks", async () => {
  const user = userEvent.setup();
  const renders = { count: 0 };
  render(
    <Shop>
      <Badge renders={renders} />
      <Rename to="  Sol " />
    </Shop>,
  );
  await user.click(cart());
  await user.click(screen.getByRole("button", { name: "Rename" }));
  expect(screen.getByRole("paragraph").textContent).toBe("Sol");
  expect(renders.count).toBe(2);
});

test("useUser outside a Shop says what is missing", () => {
  spyOn(console, "error").mockImplementation(() => {});
  expect(() => render(<Badge renders={{ count: 0 }} />)).toThrow(
    "useUser must be used inside Shop",
  );
});
