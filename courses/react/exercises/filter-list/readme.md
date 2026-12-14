# Filter a list

Write `FilterList` in `filter-list.jsx`. It takes `items`, an array of
`{ id, name }` objects, and shows:

- a text input labelled `Filter`;
- a list with one item per entry whose `name` contains the typed text, ignoring
  case, in the order of `items`;
- the text `No matches` instead of the list when no entry matches.

Each list item has a `key`, so React raises no warning.
