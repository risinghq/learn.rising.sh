import { expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { StarRating } from "./star-rating.jsx";

const group = (label) => within(screen.getByRole("group", { name: label }));
const star = (label, name) => group(label).getByLabelText(name);

function chosen(label) {
  const radios = group(label).getAllByRole("radio");
  return radios.findIndex((radio) => radio.checked) + 1;
}

function Page({ initial }) {
  const [stars, setStars] = useState(initial);
  return (
    <>
      <StarRating label="Service" value={stars} onChange={setStars} />
      <output>{stars}</output>
    </>
  );
}

test("1. there are five radio buttons with a label each", () => {
  render(<StarRating label="Food" />);
  const labels = screen
    .getAllByRole("radio")
    .map((radio) => radio.labels[0].textContent);
  expect(labels).toEqual([
    "1 star",
    "2 stars",
    "3 stars",
    "4 stars",
    "5 stars",
  ]);
  expect(chosen("Food")).toBe(0);
});

test("2. without a value it keeps the rating itself", async () => {
  const user = userEvent.setup();
  render(<StarRating label="Food" defaultValue={3} />);
  expect(chosen("Food")).toBe(3);
  await user.click(star("Food", "5 stars"));
  expect(chosen("Food")).toBe(5);
});

test("3. it says which rating was clicked", async () => {
  const user = userEvent.setup();
  const heard = [];
  render(<StarRating label="Food" onChange={(stars) => heard.push(stars)} />);
  await user.click(star("Food", "2 stars"));
  expect(heard).toEqual([2]);
});

test("4. with a value it follows the page", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Page initial={1} />);
  await user.click(star("Service", "4 stars"));
  expect(chosen("Service")).toBe(4);
  expect(screen.getByRole("status").textContent).toBe("4");

  rerender(<StarRating label="Service" value={2} />);
  rerender(<StarRating label="Service" value={5} />);
  expect(chosen("Service")).toBe(5);
});

test("5. a page that keeps the value at 0 keeps the stars empty", async () => {
  const user = userEvent.setup();
  const heard = [];
  render(
    <StarRating
      label="Service"
      value={0}
      onChange={(stars) => heard.push(stars)}
    />,
  );
  await user.click(star("Service", "3 stars"));
  expect(heard).toEqual([3]);
  expect(chosen("Service")).toBe(0);
});

test("6. two ratings on a page are two groups", () => {
  render(
    <>
      <StarRating label="Food" defaultValue={2} />
      <StarRating label="Service" defaultValue={4} />
    </>,
  );
  const names = ["Food", "Service"].map((label) => star(label, "1 star").name);
  expect(names[0]).not.toBe("");
  expect(names[0]).not.toBe(names[1]);
  expect(chosen("Food")).toBe(2);
  expect(chosen("Service")).toBe(4);
});
