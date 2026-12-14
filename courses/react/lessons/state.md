# State

Props come from the parent. State is what a component remembers itself: the text
in a field, the count of clicks, whether a menu is open. This lesson covers
`useState`, events and how React applies updates.

## useState

A local variable resets on every call, and React calls the component again for
each render. `useState` keeps a value between renders and gives a function that
changes it:

```jsx
import { useState } from "react";

function Toggle() {
  const [on, setOn] = useState(false);
  return <button onClick={() => setOn(!on)}>{on ? "On" : "Off"}</button>;
}
```

Calling `setOn` stores the new value and asks React to render `Toggle` again.
That render reads the new `on`, so the label changes. Assigning to a plain
variable changes nothing on screen, because nothing renders again.

## Events

`onClick`, `onChange` and the other event props take a function. Pass the
function; do not call it:

```jsx
<button onClick={() => setCount(count + 1)}>+</button>
```

`onClick={setCount(count + 1)}` would call the setter during the render, which
renders again, which calls it again.

## A render is a snapshot

Inside one render, `count` is a constant. A setter does not change it; it queues
a new value for the next render:

```jsx
function handleClick() {
  setCount(count + 1);
  console.log(count);
}
```

The log prints the old count. Two calls in one handler both read that old count,
so `setCount(count + 1); setCount(count + 1);` adds one, not two.

When the next value depends on the previous one, pass a function. React calls it
with the newest value, after every update queued before it:

```jsx
setCount((c) => c + 1);
setCount((c) => c + 1);
```

That adds two.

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
