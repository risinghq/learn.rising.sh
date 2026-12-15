import { expect, spyOn, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeButton, ThemeProvider, useTheme } from "./theme.jsx";

function Label() {
  return <p>{useTheme().theme}</p>;
}

test("the theme starts light", () => {
  render(
    <ThemeProvider>
      <ThemeButton />
    </ThemeProvider>,
  );
  expect(screen.getByRole("button").textContent).toBe("Theme: light");
});

test("initial sets the first theme", () => {
  render(
    <ThemeProvider initial="dark">
      <ThemeButton />
    </ThemeProvider>,
  );
  expect(screen.getByRole("button").textContent).toBe("Theme: dark");
});

test("a click switches the theme and back", async () => {
  const user = userEvent.setup();
  render(
    <ThemeProvider>
      <ThemeButton />
    </ThemeProvider>,
  );
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button").textContent).toBe("Theme: dark");
  await user.click(screen.getByRole("button"));
  expect(screen.getByRole("button").textContent).toBe("Theme: light");
});

test("every component inside the provider shares one theme", async () => {
  render(
    <ThemeProvider>
      <ThemeButton />
      <Label />
    </ThemeProvider>,
  );
  await userEvent.setup().click(screen.getByRole("button"));
  expect(screen.getByText("dark")).toBeDefined();
});

test("two providers keep separate themes", async () => {
  render(
    <>
      <ThemeProvider initial="dark">
        <Label />
      </ThemeProvider>
      <ThemeProvider>
        <ThemeButton />
      </ThemeProvider>
    </>,
  );
  await userEvent.setup().click(screen.getByRole("button"));
  expect(screen.getByText("dark")).toBeDefined();
  expect(screen.getByRole("button").textContent).toBe("Theme: dark");
});

test("useTheme outside a provider says what is missing", () => {
  spyOn(console, "error").mockImplementation(() => {});
  expect(() => render(<ThemeButton />)).toThrow(
    "useTheme must be used inside ThemeProvider",
  );
});
