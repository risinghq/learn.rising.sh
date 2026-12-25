import { expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tab, TabList, TabPanel, Tabs } from "./tabs.jsx";

function Recipe({ name = "Pancakes" }) {
  return (
    <Tabs defaultValue="shop">
      <TabList label={name}>
        <Tab value="shop">Buy</Tab>
        <Tab value="cook">Cook</Tab>
        <Tab value="eat">Eat</Tab>
      </TabList>
      <TabPanel value="shop">Milk and eggs</TabPanel>
      <TabPanel value="cook">Stir and fry</TabPanel>
      <TabPanel value="eat">Add jam</TabPanel>
    </Tabs>
  );
}

const tab = (name) => screen.getByRole("tab", { name });
const focused = () => document.activeElement.textContent;

function selected() {
  return screen
    .getAllByRole("tab")
    .filter((element) => element.getAttribute("aria-selected") === "true")
    .map((element) => element.textContent);
}

function panels() {
  return screen.queryAllByRole("tabpanel").map((panel) => panel.textContent);
}

test("1. the first render opens the default tab", () => {
  render(<Recipe />);
  expect(screen.queryAllByRole("tablist", { name: "Pancakes" }).length).toBe(1);
  expect(selected()).toEqual(["Buy"]);
  expect(tab("Eat").getAttribute("aria-selected")).toBe("false");
  expect(panels()).toEqual(["Milk and eggs"]);
});

test("2. a click opens a tab", async () => {
  const user = userEvent.setup();
  render(<Recipe />);
  await user.click(tab("Cook"));
  expect(selected()).toEqual(["Cook"]);
  expect(panels()).toEqual(["Stir and fry"]);
});

test("3. each panel is named by its own tab", () => {
  render(
    <>
      <Recipe name="Pancakes" />
      <Recipe name="Omelette" />
    </>,
  );
  const names = screen
    .getAllByRole("tabpanel")
    .map((panel) => panel.getAttribute("aria-labelledby"));
  const ids = screen
    .getAllByRole("tab", { name: "Buy" })
    .map((element) => element.id);
  expect(names).toEqual(ids);
  expect(new Set(ids).size).toBe(2);
});

test("4. the Tab key stops at the open tab only", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Recipe />
      <button>After</button>
    </>,
  );
  await user.click(tab("Cook"));
  await user.click(document.body);
  await user.tab();
  expect(focused()).toBe("Cook");
  await user.tab();
  expect(focused()).toBe("After");
});

test("5. the arrows open the tab beside this one", async () => {
  const user = userEvent.setup();
  render(<Recipe />);
  await user.click(tab("Buy"));
  await user.keyboard("{ArrowRight}");
  expect(focused()).toBe("Cook");
  expect(panels()).toEqual(["Stir and fry"]);
  await user.keyboard("{ArrowLeft}");
  expect(focused()).toBe("Buy");
  expect(panels()).toEqual(["Milk and eggs"]);
});

test("6. the arrows go round at both ends", async () => {
  const user = userEvent.setup();
  render(<Recipe />);
  await user.click(tab("Buy"));
  await user.keyboard("{ArrowLeft}");
  expect(selected()).toEqual(["Eat"]);
  await user.keyboard("{ArrowRight}");
  expect(selected()).toEqual(["Buy"]);
});
