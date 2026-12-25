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

`onClick`, `onChange` and the other event props take a function. Pass the
function; do not call it:

```jsx
<button onClick={() => setCount(count + 1)}>+</button>
```

`onClick={setCount(count + 1)}` would call the setter during the render, which
renders again, which calls it again.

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

State can hold an object or an array. Treat it as read-only. To change it, make
a new one and pass that to the setter.

React decides whether anything changed by comparing the old and new values with
`Object.is`. For an object, that asks whether both are the same object, not
whether they hold the same data. So this handler changes the array and still
shows nothing:

```jsx
function add(text) {
  todos.push({ id: crypto.randomUUID(), text, done: false });
  setTodos(todos);
}
```

`todos` is the array React already holds. `Object.is(todos, todos)` is true, so
React skips the render, and the new item stays hidden until something else
renders the component. Worse, the snapshot from the earlier render now holds the
new item too, so code that compares before and after sees no difference.

Build the next value instead. Each common change has a form that returns a new
array and leaves the old one alone:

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
