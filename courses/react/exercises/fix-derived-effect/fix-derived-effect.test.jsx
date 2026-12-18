import { expect, test } from "bun:test";
import { Profiler } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Search } from "./fix-derived-effect.jsx";

const FRUIT = ["apple", "apricot", "banana", "cherry"];

function shown() {
  return screen.queryAllByRole("listitem").map((li) => li.textContent);
}

function counted(ui) {
  const commits = [];
  const view = render(
    <Profiler id="search" onRender={(id, phase) => commits.push(phase)}>
      {ui}
    </Profiler>,
  );
  commits.length = 0;
  return { commits, view };
}

test("typing filters the list", async () => {
  render(<Search items={FRUIT} />);
  await userEvent.setup().type(screen.getByLabelText("search"), "ap");
  expect(shown()).toEqual(["apple", "apricot"]);
});

test("each keystroke renders once", async () => {
  const user = userEvent.setup();
  const { commits } = counted(<Search items={FRUIT} />);
  await user.type(screen.getByLabelText("search"), "an");
  expect(commits).toEqual(["update", "update"]);
  expect(shown()).toEqual(["banana"]);
});

test("new items are filtered by the current query", async () => {
  const { rerender } = render(<Search items={FRUIT} />);
  await userEvent.setup().type(screen.getByLabelText("search"), "ch");
  rerender(<Search items={[...FRUIT, "peach"]} />);
  expect(shown()).toEqual(["cherry", "peach"]);
});

test("new items render once", () => {
  const { commits, view } = counted(<Search items={FRUIT} />);
  view.rerender(
    <Profiler id="search" onRender={(id, phase) => commits.push(phase)}>
      <Search items={["fig"]} />
    </Profiler>,
  );
  expect(commits).toEqual(["update"]);
  expect(shown()).toEqual(["fig"]);
});
