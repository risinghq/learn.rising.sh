import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { TextField } from "./text-field.jsx";

const HINT = "We send the ticket here";
const ERROR = "This address has no @";

const field = (label) => screen.getByLabelText(label);

function description(label) {
  const id = field(label).getAttribute("aria-describedby");
  return id === null ? null : document.getElementById(id)?.textContent;
}

test("1. the label belongs to the input", () => {
  render(<TextField label="Email" />);
  expect(field("Email").tagName).toBe("INPUT");
});

test("2. two fields keep their labels and their hints apart", () => {
  render(
    <>
      <TextField label="Name" name="name" hint="As in your passport" />
      <TextField label="Email" name="email" hint={HINT} />
    </>,
  );
  expect(field("Name").name).toBe("name");
  expect(field("Email").name).toBe("email");
  expect(description("Name")).toBe("As in your passport");
  expect(description("Email")).toBe(HINT);
});

test("3. an error takes the place of the hint", () => {
  const { rerender } = render(<TextField label="Email" hint={HINT} />);
  expect(field("Email").getAttribute("aria-invalid")).not.toBe("true");
  rerender(<TextField label="Email" hint={HINT} error={ERROR} />);
  expect(description("Email")).toBe(ERROR);
  expect(field("Email").getAttribute("aria-invalid")).toBe("true");
  expect(screen.queryAllByText(HINT).length).toBe(0);
});

test("4. with no hint and no error, the input points at nothing", () => {
  render(<TextField label="Email" />);
  expect(description("Email")).toBe(null);
});

test("5. the other props reach the input", async () => {
  const user = userEvent.setup();
  const typed = [];
  render(
    <TextField
      label="Email"
      type="email"
      required
      onChange={(event) => typed.push(event.target.value)}
    />,
  );
  await user.type(field("Email"), "hi");
  expect(field("Email").type).toBe("email");
  expect(field("Email").required).toBe(true);
  expect(typed).toEqual(["h", "hi"]);
});

test("6. a ref reaches the input", () => {
  const ref = createRef();
  render(<TextField label="Email" name="email" ref={ref} />);
  expect(ref.current?.name).toBe("email");
});
