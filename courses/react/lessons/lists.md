# Lists and derived values

A todo app says "3 done" above a list with two ticks in it. Add a task and tick
it, and the header goes to 4, one too many again. Reload the page and both
agree.

The person who reported it had deleted a finished task. The code that ticks a
task updates the count, and so does the code that unticks one. The code that
deletes was written a month later, and nobody remembered the count.

You could add the missing line. This lesson ends up removing the other two. On
the way it covers what a list needs: rendering an array, keys and inputs that
filter it.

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

Guess first. A list shows Ada, Grace and Linus, each with a text field, and uses
the array index as the key. You type a note next to Grace, then remove Ada.
Where is the note?

1. Next to Grace.
2. Next to Linus.
3. It is gone.

<details data-answer="2">
<summary>Result</summary>

The second. Grace moves up to index 0, but the field with the note belongs to
key 1, and key 1 is now Linus.

</details>

Use a stable id from the data. An array index is not stable: when you remove or
filter an item, the indexes of the items after it shift, and React reuses the
wrong item's state, such as the text in its input.

Try it. Type a note next to Grace, then remove Ada. Change `key={index}` to
`key={person.id}` and try again.

```jsx playground
import { useState } from "react";

const PEOPLE = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Grace" },
  { id: 3, name: "Linus" },
];

export default function App() {
  const [people, setPeople] = useState(PEOPLE);

  function remove(id) {
    setPeople(people.filter((person) => person.id !== id));
  }

  return (
    <ul>
      {people.map((person, index) => (
        <li key={index}>
          <span>{person.name}</span>
          <input aria-label={`Note for ${person.name}`} />
          <button onClick={() => remove(person.id)}>Remove</button>
        </li>
      ))}
    </ul>
  );
}
```

```css playground
ul {
  list-style: none;
  padding: 0;
  font-family: system-ui, sans-serif;
}

li {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-block: 0.5rem;
}

span {
  width: 4rem;
}
```

A key that changes on every render fails the other way:

```jsx
<li key={Math.random()}>
```

No old key matches a new one, so React throws away every row and builds it
again. Each input loses its text and focus whenever the list renders, and the
whole list pays the cost of creating fresh DOM. A key must stay the same for the
same item, and differ between items. An id from the data does both. When the
data has no id, add one where the item is created, with `crypto.randomUUID()`,
and store it with the item.

## Controlled inputs

You add a search field above a list, and a button that clears the search:

```jsx
const [query, setQuery] = useState("");

<input onChange={(e) => setQuery(e.target.value)} />
<button onClick={() => setQuery("")}>Clear</button>
```

You type "ada" and one name is left. You press Clear. All the names are back,
and the field still says "ada".

The text exists twice. The browser keeps what is in the field, and your state
has a copy. Typing changes both, and the button changes only the copy. Give the
field its text from the state, and there is one:

```jsx
<input value={query} onChange={(e) => setQuery(e.target.value)} />
```

An input like this is called controlled. The field shows what the state says, so
Clear empties it too. If you leave `onChange` out, the state never changes, and
you cannot type.

Wrap the input in a `<label>` so the text names the field for screen readers and
for tests.

## Compute, do not store

A value you can compute from props and state needs no state of its own. Compute
it during the render:

```jsx
const done = todos.filter((todo) => todo.done).length;
```

The todo app that said "3 done" kept that number in state of its own, so every
change to `todos` had to update it too, and the delete button did not. With the
line above there is nothing to update. Delete a task, and the next render counts
the ones that are left.

```exercise
filter-list
```

## Editing a list in state

The rule from the lesson on state holds for a list the user edits: build the
next value, and leave the old one alone. A playlist in state is one object with
a title and an array of songs. Renaming it needs a new object with the same
songs. Moving a song needs a new array and a new object around it.

```exercise
playlist
```

## What a render costs

Computing on every render sounds wasteful, so measure it. On a 2017 laptop
(Intel i7-7700T) with React's production build, filtering an array of names by a
typed query took:

- 1,000 names: 0.13 ms.
- 10,000 names: 1.2 ms.
- 100,000 names: 10.8 ms.

A screen at 60 Hz draws a frame every 16.7 ms. The filter fits in that budget
many times over until the list reaches tens of thousands of items.

The rows cost more than the filter. Rendering 10,000 rows took 9.8 ms. Typing a
query that cut those 10,000 rows down to 1,000 took 21.4 ms in total, and the
filter was about 1 ms of it. The rest was React comparing rows and the browser
removing 9,000 of them.

So compute derived values during the render, and cache one only when a
measurement says it is slow. A list too long to render smoothly is fixed by
rendering fewer rows: page it, or render only the rows on screen.

Sorting is derived too. `toSorted` returns a new array. `sort` reorders the
array it is called on, and when that array came from props or state, it changes
data another render still reads.

```exercise
leaderboard
```
