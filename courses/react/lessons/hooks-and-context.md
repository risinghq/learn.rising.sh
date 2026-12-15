# Hooks and context

A hook is a function whose name starts with `use` and that calls other hooks.
Write your own to share logic between components. Context shares a value with a
whole subtree without passing it through every prop.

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

## Initial state from a function

`useState(read())` calls `read` on every render and throws the result away after
the first. Pass the function itself and React calls it once:

```jsx
const [saved, setSaved] = useState(() =>
  JSON.parse(localStorage.getItem("saved")),
);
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

Components below the provider call `useUser()`, and all of them see the same
state. The default `null` and the check in `useUser` turn a forgotten provider
into a clear error and not a crash on `undefined`.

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

In `use-local-storage` you write a hook that remembers its value. In `theme` you
write a provider and its hook.

```exercise
use-local-storage
theme
```
