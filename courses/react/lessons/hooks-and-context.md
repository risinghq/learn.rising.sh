# Hooks and context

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

Both components run the same code, and each has a cart of its own. `useCart` is
a good hook. It was asked to do the job of something else, context, and this
lesson covers both.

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

Every component that calls `useWindowWidth()` gets its own state and its own
listener. A hook shares code, not state.

The rules of hooks: call them at the top level of a component or another hook,
never inside a condition or a loop. React matches each call to its state by
order.

```exercise
use-debounced
```

## Initial state from a function

`useState(read())` calls `read` on every render and throws the result away after
the first. Pass the function itself and React calls it once:

```jsx
const [saved, setSaved] = useState(() =>
  JSON.parse(localStorage.getItem("saved")),
);
```

```exercise
use-local-storage
```

## Context

Context carries a value from a provider to every component below it:

```jsx
import { createContext, useContext, useState } from "react";

const UserContext = createContext(null);

function UserProvider({ children }) {
  const [name, setName] = useState("Ana");
  return <UserContext value={{ name, setName }}>{children}</UserContext>;
}

function useUser() {
  const value = useContext(UserContext);
  if (value === null)
    throw new Error("useUser must be used inside UserProvider");
  return value;
}
```

The state lives once, in the provider. Components below it call `useUser()`, and
all of them see the same name. Give the cart a provider like this one, and the
header counts the coffee too. The default `null` and the check in `useUser` turn
a forgotten provider into a clear error and not a crash on `undefined`.

Try it. Two components read one name. Click the button and both change.

```jsx playground
import { createContext, useContext, useState } from "react";

const NameContext = createContext(null);

function Greeting() {
  const { name } = useContext(NameContext);
  return <p>Hello, {name}</p>;
}

function Rename() {
  const { setName } = useContext(NameContext);
  return <button onClick={() => setName("Luz")}>Rename</button>;
}

export default function App() {
  const [name, setName] = useState("Ana");
  return (
    <NameContext value={{ name, setName }}>
      <Greeting />
      <Rename />
    </NameContext>
  );
}
```

```exercise
theme
```

## Every reader renders when the value changes

Guess first. `App` holds a name and a cart, and renders
`<UserContext value={{ name, setName }}>`. Below it, 1,000 rows wrapped in
`memo` read the name. You add an item to the cart. How many rows render?

1. None, because the name did not change.
2. None, because `memo` skips them.
3. All 1,000.

<details data-answer="3">
<summary>Result</summary>

The third. `App` renders and builds a new `{ name, setName }`. The name inside
is the same, but the object is not.

</details>

React compares a provider's new value with the old one by `Object.is`. When they
differ, every component that reads the context renders, and `memo` does not stop
it, because `memo` only compares props.

`{ name, setName }` written inside the JSX is a new object each time the
component around the provider renders. In `UserProvider` that costs nothing: its
only state is the name, so it renders only when the name changes. The cost
appears when the provider sits in a component that holds other state. Here App
holds the name and a cart. Add an item to the cart and watch the rows.

```figure
context-renders
```

On a 2017 laptop CPU with React 19's production build, 1,000 rows wrapped in
`memo` read the name. A cart click with the inline object rendered all 1,000 of
them, about 1.3 ms. With the value in `useMemo`, no row rendered, and the click
took about 0.02 ms. A frame at 60 Hz lasts 16.7 ms, so 1.3 ms is no emergency.
It grows with every reader and with the work each one does, and it is spent on
every keystroke when App also holds an input.

`useMemo` keeps the same object until the name changes. `setName` never changes,
so it needs no place in the list:

```jsx
const value = useMemo(() => ({ name, setName }), [name]);
return <UserContext value={value}>{children}</UserContext>;
```

A function you write yourself, such as a `rename` that trims its argument, is a
new function on every render. Wrap it in `useCallback` and list it, or the
object changes anyway.

React Compiler, a build step you can add to a project, writes this kind of
memoization for you. Check whether your project has it before you add `useMemo`
by hand. The exercises run without it, so you see what it does.

```exercise
fix-context-value
```

## Props first

Context hides where a value comes from. Passing a prop through two levels is
fine. When a middle component only forwards a prop it never reads, hand it the
finished element instead:

```jsx
function Layout({ sidebar, children }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  );
}

<Layout sidebar={<Avatar user={user} />}>
  <Feed user={user} />
</Layout>;
```

`Layout` never sees `user`. Reach for context when many components at different
depths read the same value: the theme, the signed-in user, the language.
