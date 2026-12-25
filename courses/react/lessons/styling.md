# Styling

You add a page of recipes. In its stylesheet, `Recipes.css`, you make the titles
big and orange:

```css
.title {
  font-size: 3rem;
  color: darkorange;
}
```

The recipes look right. A day later someone asks why the titles in the shopping
cart are big and orange. You did not touch the cart. Its component imports
`Cart.css`, which has no orange in it.

You search the project for `className="title"` and find it twice, in `Recipes`
and in `Cart`. This lesson explains what one has to do with the other, and how
to style a component so that it stays in its place.

## A class name belongs to the page

In a Vite project you import a stylesheet from the component that needs it:

```jsx
import "./Recipes.css";

export function Recipe({ name }) {
  return <h2 className="title">{name}</h2>;
}
```

The import looks like it ties the styles to `Recipe`. It does not. Vite adds the
rules to the page, and CSS has always worked on the whole page: `.title` matches
every element with that class, whoever rendered it.

You could call one `recipe-title` and the other `cart-title`, and be careful for
as long as the project lives. A CSS module does that part for you. Name the file
`Recipe.module.css` and import an object from it:

```jsx
import styles from "./Recipe.module.css";

export function Recipe({ name }) {
  return <h2 className={styles.title}>{name}</h2>;
}
```

You still write `.title` in the file. Vite changes the name to one that no other
file has, such as `_title_1x2ab_1`, and `styles.title` holds that name. The cart
can have a `.title` of its own again.

A misspelled class gives no error. `styles.titel` is `undefined`, React leaves
the attribute out, and the element has no style. When a style is missing, look
at the element's `class` in the browser's inspector first.

## A class that depends on state

A class name is a string, so you can compute it like any other:

```jsx
<li className={done ? "task task-done" : "task"}>{name}</li>
```

With two or three conditions, put the names in an array and drop the empty ones:

```jsx
const names = ["task", done && "task-done", late && "task-late"];
<li className={names.filter(Boolean).join(" ")}>{name}</li>;
```

Without the `filter`, a task that is not done would get a class called `false`.

Guess first. Here somebody saved a few characters:

```jsx
<li className={"task " + done ? "task-done" : "task-open"}>{name}</li>
```

`done` is `false`. Which class does the item get?

1. `task task-open`
2. `task-open`
3. `task-done`

<details data-answer="3">
<summary>Result</summary>

The third. `+` runs before `?`, so the question is about `"task false"`, a
string that is not empty, and that counts as true. Every task gets `task-done`,
and none gets `task`.

</details>

Parentheses around the condition repair it. The array has no such trap.

```exercise
fix-red-orders
```

## Let the state do the styling

A button that stays pressed has to say so to a screen reader too. HTML has an
attribute for that, `aria-pressed`. Once it is there, the class `button-pressed`
would repeat what the attribute says, and the two can disagree. CSS can read the
attribute:

```css
.size[aria-pressed="true"] {
  background: #3d36d6;
  color: white;
}
```

Now you cannot get the looks without the meaning. If the button turns purple, a
screen reader says "pressed".

The same goes for the states the browser knows. Use `:disabled` for a button
nobody can click, `[aria-expanded="true"]` for an open panel and
`[aria-current="page"]` for the link to the page you are on.

Try it. Pick a size. Then delete the `aria-pressed` line, and the color goes
with it.

```jsx playground
import { useState } from "react";

const SIZES = ["S", "M", "L"];

export default function App() {
  const [size, setSize] = useState("M");

  return (
    <div role="group" aria-label="Size">
      {SIZES.map((name) => (
        <button
          key={name}
          className="size"
          aria-pressed={name === size}
          onClick={() => setSize(name)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
```

```css playground
.size {
  min-width: 3rem;
  padding: 0.5rem;
  border: 2px solid #3d36d6;
  border-radius: 0.5rem;
  background: white;
  color: #3d36d6;
  font: inherit;
}

.size[aria-pressed="true"] {
  background: #3d36d6;
  color: white;
}

.size:focus-visible {
  outline: 3px solid darkorange;
  outline-offset: 2px;
}
```

```exercise
seat-map
```

## A number for the stylesheet

A song is 37 percent played, and the bar should be 37 percent full. No class
name can say that. The `style` prop can. It takes an object, with the property
names in camel case:

```jsx
<div style={{ width: `${percent}%` }} />
```

That works, and it has a cost. The width now lives in the component, and a rule
in the stylesheet cannot change it for a phone, because `style` wins over the
file. So give the stylesheet the number and let it decide what to do with it. A
name that starts with `--` is a custom property, a variable that CSS can read:

```jsx
<div className="bar" style={{ "--played": percent / 100 }} />
```

```css
.bar::before {
  width: calc(var(--played) * 100%);
}
```

Try it. Drag the slider: React sets one number, and the stylesheet uses it for
the width and for the color.

```jsx playground
import { useState } from "react";

export default function App() {
  const [percent, setPercent] = useState(37);

  return (
    <>
      <label>
        Played
        <input
          type="range"
          value={percent}
          onChange={(e) => setPercent(Number(e.target.value))}
        />
      </label>
      <div className="bar" style={{ "--played": percent / 100 }} />
      <p>{percent}% played</p>
    </>
  );
}
```

```css playground
.bar {
  height: 1.5rem;
  margin-top: 1rem;
  border-radius: 1rem;
  background: #d9d7f7;
  overflow: hidden;
}

.bar::before {
  content: "";
  display: block;
  height: 100%;
  width: calc(var(--played) * 100%);
  background: hsl(calc(240 + var(--played) * 90) 65% 50%);
}
```

The text under the bar matters as much as the bar. A color or a length says
nothing to someone who cannot see it, so write the value down too.

```exercise
practice-log
```

## A dark theme

Custom properties pass from an element to everything inside it, and that is
enough for a theme. Name each color by its job, and give the names other values
when the theme is dark:

```css
:root {
  --page: white;
  --text: #1c1858;
}

:root[data-theme="dark"] {
  --page: #14122e;
  --text: #e9e8ff;
}

body {
  background: var(--page);
  color: var(--text);
}
```

One attribute on the page switches everything, and no component renders again.
The attribute is outside React's `<div id="root">`, so an effect sets it, as an
effect set the page title:

```jsx
useEffect(() => {
  document.documentElement.dataset.theme = theme;
}, [theme]);
```

Effects have a lesson of their own, in the next unit. Until then, put
`data-theme={theme}` on the outermost element your app renders and write
`[data-theme="dark"]` in the CSS.

You may meet other ways to style React. Tailwind gives you small ready-made
classes that you combine in `className`, and some libraries let you write CSS
inside the component. They all end up as class names and rules on the page, so
what you saw here still explains what they do.
