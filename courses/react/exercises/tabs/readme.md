# Tabs

Write four components in `tabs.jsx` that work together:

```jsx
<Tabs defaultValue="shop">
  <TabList label="Pancakes">
    <Tab value="shop">What to buy</Tab>
    <Tab value="cook">What to do</Tab>
  </TabList>
  <TabPanel value="shop">Milk, eggs and flour</TabPanel>
  <TabPanel value="cook">Stir, wait and fry</TabPanel>
</Tabs>
```

`Tabs` keeps which tab is open and starts with `defaultValue`. The pages that
use it never pass that on: a `Tab` and a `TabPanel` find it themselves.

- `TabList` is a `<div role="tablist">` with `label` as its `aria-label`.
- `Tab` is a `<button role="tab">` with `aria-selected`, `"true"` on the open
  tab and `"false"` on the others. A click opens it.
- `TabPanel` is a `<div role="tabpanel">`. Only the open one is on the page. Its
  `aria-labelledby` is the `id` of its tab.

Then the keyboard. The Tab key goes to the open tab only, and the next press
leaves the list: the open tab has `tabIndex={0}`, the others `tabIndex={-1}`.
Inside the list, the right and left arrows open the next and the previous tab
and move the focus to it. After the last tab comes the first, and the other way
round.

Two sets of tabs on one page may use the same values, so the ids cannot be made
from `value` alone.
