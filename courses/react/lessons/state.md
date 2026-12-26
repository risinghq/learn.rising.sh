# State

This button should say "Saved" after a click:

```jsx
function SaveButton() {
  let saved = false;

  function handleClick() {
    saved = true;
    console.log(saved);
  }

  return <button onClick={handleClick}>{saved ? "Saved" : "Save"}</button>;
}
```

Click it, and the console prints `true`. The button still says "Save". The
variable changed, the handler ran, and nothing moved on the page.

React put "Save" on the page when it called `SaveButton`, and nobody told it to
call the function again. Even if it did, the first line would set `saved` back
to `false`. The component needs a value that survives the next call and a way to
ask for that call. That is state.

## useState

`useState` keeps a value between renders and gives a function that changes it:

```jsx
import { useState } from "react";

function Toggle() {
  const [on, setOn] = useState(false);
  return <button onClick={() => setOn(!on)}>{on ? "On" : "Off"}</button>;
}
```

Calling `setOn` stores the new value and asks React to render `Toggle` again.
That render reads the new `on`, so the label changes.

Use state for what a component has to remember by itself: the text in a field,
the count of clicks, whether a menu is open. What the parent already knows comes
in as props.

## Events

Next you write a button that counts. It looks shorter without the arrow, so you
leave it out:

```jsx
<button onClick={setCount(count + 1)}>+</button>
```

Nobody has clicked yet, and the page is already white:

```text
Too many re-renders. React limits the number of renders to prevent an infinite loop.
```

The brackets after `setCount` call it, there and then, while React is rendering.
The new count asks for another render, which calls it again. `onClick` wanted a
function to keep for later, and an arrow makes one:

```jsx
<button onClick={() => setCount(count + 1)}>+</button>
```

It is the same with `onChange` and every other event prop. A function that needs
nothing from you goes in by its name, as in `onClick={handleClick}`.

## A render is a snapshot

This handler sets the count, then logs it:

```jsx
function handleClick() {
  setCount(count + 1);
  console.log(count);
}
```

Guess first. `count` is 0 and you click once. What does the log print?

1. 0
2. 1
3. `undefined`, because the new value is not ready.

<details data-answer="1">
<summary>Result</summary>

The first. The button shows 1 after the click, but the log prints 0.

</details>

Inside one render, `count` is a constant. A setter does not change it; it queues
a new value for the next render. So the log prints the old count. Two calls in
one handler both read that old count, so
`setCount(count + 1); setCount(count + 1);` adds one, not two.

When the next value depends on the previous one, pass a function. React calls it
with the newest value, after every update queued before it:

```jsx
setCount((c) => c + 1);
setCount((c) => c + 1);
```

That adds two.

The difference is in what the queue holds. Step through one click of a button
whose handler calls the setter three times, once for each form:

```figure
update-queue
```

`count + 1` is worked out while the handler runs, in a render where `count` is
0, so all three items say "replace with 1". A function waits in the queue, and
React runs it later with the value the item before it produced.

Try it. Click the button and open the Console: the count goes up by one, and the
log shows the count before the click. Change both calls to
`setCount((c) => c + 1)` and click again.

```jsx playground
import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    console.log(count);
  }

  return <button onClick={handleClick}>Clicked {count} times</button>;
}
```

```exercise
counter
fix-add-three
```

## Objects and arrays in state

You add "Buy milk" to a list of todos, and nothing happens. You add "Call Ana",
and nothing happens. Then you click a button that has to do with something else,
and both appear.

```jsx
function add(text) {
  todos.push({ id: crypto.randomUUID(), text, done: false });
  setTodos(todos);
}
```

So the array had them all along. What was missing is the render. When you call a
setter, React compares the old value with the new one, using `Object.is`. For an
object or an array, that asks whether both are the same one, not whether they
hold the same data. `todos` is the array React already has, so it sees no change
and does nothing. The other button caused a render, and that one read the full
array.

Treat what is in state as read-only, then, and give the setter a new array. Each
common change has a form that makes one and leaves the old one alone:

- Add: `[...todos, item]`.
- Remove: `todos.filter((t) => t.id !== id)`.
- Sort: `todos.toSorted(byText)`.
- Change one item: `map`, with a new object for that item and the old object for
  every other one.

```jsx
setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
```

`push`, `splice`, `sort` and assignment to `todos[i]` all change the array in
place. Use them only on a copy you made in the same handler.

The spread copies one level. `{ ...t, done: true }` is a new todo, but if `t`
held a nested object, the copy points at the same nested object. Copy each level
you change.
