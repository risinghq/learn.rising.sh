# Your own hooks

The product page and the header both need the cart, so you move its state into a
function, `useCart()`, and call it in both. You add a coffee. The product page
says "1 in your cart", and the header says 0.

```jsx
function useCart() {
  const [items, setItems] = useState([]);
  const add = (item) => setItems((old) => [...old, item]);
  return { items, add };
}
```

You log `items` in both. Each component runs the same code and prints a
different array. `useCart` is a good hook. You expected something from it that
hooks do not do. This lesson covers what they do, and the next one gives the
header its coffee.

## Your own hook

Take the code that uses `useState` and `useEffect` together, move it into a
function, and return what the component needs:

```jsx
import { useEffect, useState } from "react";

function useWindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return width;
}
```

A component now says `const width = useWindowWidth()` and does not care about
listeners. Start the name with `use`. React's linter finds your hooks by that
name when it checks how you call them.

Every component that calls `useWindowWidth()` gets its own state and its own
listener. A hook shares code, not state, and that is what happened to the cart:
two calls, two carts.

Try it. Both counters use the same hook. Click one, and the other stays where it
was.

```jsx playground
import { useState } from "react";

function useCount(start) {
  const [count, setCount] = useState(start);
  const add = () => setCount((c) => c + 1);
  return { count, add };
}

function Counter({ name }) {
  const { count, add } = useCount(0);
  return (
    <button onClick={add}>
      {name}: {count}
    </button>
  );
}

export default function App() {
  return (
    <>
      <Counter name="Coffee" />
      <Counter name="Tea" />
    </>
  );
}
```

```exercise
use-debounced
```

## React counts your calls

A profile page loads its user with a hook and offers a button to edit the name.
The linter underlines the second `useState`. The code looks fine to you, so you
open the page:

```jsx
function Profile({ id }) {
  const user = useUser(id);
  if (!user) return <p>Loading…</p>;

  const [editing, setEditing] = useState(false);
  return <button onClick={() => setEditing(!editing)}>{user.name}</button>;
}
```

Guess first. `user` is `null` in the first render and arrives a second later.
What does the page show then?

1. The button with the name.
2. "Loading…" for ever.
3. Nothing, because React throws an error.

<details data-answer="3">
<summary>Result</summary>

The third. The console says "Rendered more hooks than during the previous
render", and the page is blank.

</details>

`useState(false)` does not say which state it wants. React keeps the states of a
component in a list and hands them out in the order of the calls: the first call
gets the first state, the second call gets the second. The first render of
`Profile` returned after `useUser`, and the next render went on and asked for
one state more than the list holds. React cannot tell a new call from a call
that moved, so it stops.

So call hooks at the top level of a component or of another hook, above any
early `return`, and never inside a condition or a loop. When a condition
matters, put it inside the effect, or move the part that needs the hook into a
component of its own.

```exercise
fix-early-return
```

## Initial state from a function

A page keeps the articles you saved in `localStorage`. After a year there are
many, and the search field on the same page has become slow. The search looks
guilty, so you take it out and leave an empty field. It is still slow. Then you
put a `console.log` in `readSaved`, which reads the articles, and see a line for
every key you press.

```jsx
const [saved, setSaved] = useState(readSaved());
```

React uses the initial state once, in the first render. But `readSaved()` is an
ordinary call, and JavaScript runs it before `useState` even starts. So each
render reads and parses the whole list, and React throws the result away. Pass
the function without calling it, and React calls it, the first time only:

```jsx
const [saved, setSaved] = useState(readSaved);
```

If it needs an argument, wrap it: `useState(() => readSaved("articles"))`.

```exercise
use-local-storage
```
