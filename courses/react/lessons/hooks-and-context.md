# Context

`App` holds the cart, and the header shows how many things are in it. Between
them sit `Page`, `TopBar` and `Menu`. None of the three uses the cart. Each one
takes `cart` as a prop and hands it to the next.

Then the header needs a button that empties the cart, and you edit five files to
add it. A week later you use `Menu` on another page, forget the prop, and the
page is white:

```text
TypeError: Cannot read properties of undefined (reading 'length')
```

A hook of your own does not help. As the last lesson showed, the header would
get an empty cart of its own. There are two ways out, and the first needs
nothing new.

## Props first

Passing a prop through two levels is fine. When a middle component only forwards
a prop it never reads, hand it the finished element instead:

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

`Layout` never sees `user`. The page that owns the user writes `<Avatar>`
itself, so a new prop for the avatar changes one file.

The cart is harder. The header reads it, and so do the checkout and a button on
every product, all at different depths. The theme, the signed-in user and the
language are like that too. For those there is context. It has a price: the
props of a component no longer show everything it depends on.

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
header counts the coffee too, while `Page`, `TopBar` and `Menu` forget that a
cart exists.

The default `null` and the check in `useUser` are for the day somebody forgets
the provider. The error then says what is missing, which `reading 'length'` did
not.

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
