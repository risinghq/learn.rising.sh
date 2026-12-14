# Lists and derived values

Most screens show a collection: messages, products, search results. This lesson
covers rendering an array, keys, controlled inputs, and values you compute
instead of storing.

## Rendering an array

JSX shows an array of elements in order, so `map` turns data into a list:

```jsx
function Names({ people }) {
  return (
    <ul>
      {people.map((person) => (
        <li key={person.id}>{person.name}</li>
      ))}
    </ul>
  );
}
```

## Keys

The `key` tells React which item is which between renders. When the list
changes, React matches old and new items by key, keeps the ones it knows, and
creates only the new ones. Without keys, React warns and matches by position.

Use a stable id from the data. An array index is not stable: when you remove or
filter an item, the indexes of the items after it shift, and React reuses the
wrong item's state, such as the text in its input.

## Controlled inputs

An input whose value lives in state is controlled. Its `value` comes from state,
and `onChange` writes every keystroke back:

```jsx
const [query, setQuery] = useState("");

<input value={query} onChange={(e) => setQuery(e.target.value)} />;
```

Wrap the input in a `<label>` so the text names the field for screen readers and
for tests.

## Compute, do not store

A value you can compute from props and state needs no state of its own. Compute
it during the render:

```jsx
const done = todos.filter((todo) => todo.done).length;
```

A second piece of state for `done` would have to be updated wherever `todos`
changes, and one missed update shows a wrong number. A computed value is always
in step.

```exercise
filter-list
```
