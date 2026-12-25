# Components others can use

Your app has buttons on every page, so you write one `Button` and use it
everywhere:

```jsx
export function Button({ children, onClick }) {
  return (
    <button type="button" className="button" onClick={onClick}>
      {children}
    </button>
  );
}
```

A week later a customer has paid twice. On the payment page you find a line that
should have made that impossible:

```jsx
<Button disabled={paying} onClick={pay}>
  Pay
</Button>
```

You log `paying`, and it is `true` after the first click. You look at the page,
and the button is not gray. In the inspector the element has no `disabled` at
all.

The page asked for a disabled button, and `Button` never read that prop. React
does not complain about it, because props are an object, and an object may hold
things nobody looks at. This lesson is about components that somebody else will
use, and what that person expects from them.

## Pass on what you do not use

You could add `disabled` to the list of props. Next week someone needs
`aria-label`, then `title`, then `type="submit"`. Take what your component has
an opinion about, and hand the rest to the element:

```jsx
export function Button({ className, ...rest }) {
  return <button type="button" className="button" {...rest} />;
}
```

`...rest` collects every prop you did not name, `children` and `onClick`
included. A `ref` is a prop like the others, so it arrives at the element too.
Older code wraps the component in `forwardRef` for that, which React 19 no
longer needs.

Guess first. In the version below, `className` is not named, so it is in `rest`:

```jsx
function Button({ ...rest }) {
  return <button className="button" {...rest} />;
}

<Button className="wide">Pay</Button>;
```

Which classes does the element get?

1. `button wide`
2. `wide`
3. `button`

<details data-answer="2">
<summary>Result</summary>

The second. An element has one `className`, and the attribute that comes last
wins. Nothing joins the two, so the button loses its looks.

</details>

So the order says who decides. What stands before `{...rest}` is a default the
page can change, such as `type="button"`. What stands after it cannot be
changed. When both should count, take the prop out and join them yourself:

```jsx
export function Button({ className, ...rest }) {
  const names = ["button", className].filter(Boolean).join(" ");
  return <button type="button" {...rest} className={names} />;
}
```

A handler follows the same rule, and there the loss is harder to see.

```exercise
fix-lost-click
```

## An id belongs to the page

A label finds its field by `id`. Here is a small component for a field, used
twice, for a guest and for the person who invites them:

```jsx
function NameField({ label }) {
  return (
    <p>
      <label htmlFor="name">{label}</label>
      <input id="name" />
    </p>
  );
}
```

You click the text "Invited by", the label of the second field. Where does the
cursor go?

1. To the second field.
2. To the first field.
3. Nowhere, because the id is not unique.

<details data-answer="2">
<summary>Result</summary>

To the first. The browser looks for an element with the id `name` and takes the
first one on the page. It gives no error.

</details>

Try it. Click both labels. Then uncomment the line with `useId`, use `id` in
both places, and click again.

```jsx playground
import { useId } from "react";

function NameField({ label }) {
  // const id = useId();

  return (
    <p>
      <label htmlFor="name">{label}</label> <input id="name" />
    </p>
  );
}

export default function App() {
  return (
    <>
      <NameField label="Guest" />
      <NameField label="Invited by" />
    </>
  );
}
```

It is the trouble of `.title` in the styling lesson again: an id, like a class
name, belongs to the whole page, and a component does not know what else is on
it. `useId` returns a string that is different for each component on the page
and stays the same between its renders.

One is enough for several elements. Add an ending for each: `${id}-hint`,
`${id}-error`. Do not use it as a `key` in a list. A key has to come from the
item, and `useId` knows nothing about your items.

```exercise
text-field
```

## Who keeps the value

An `<input>` can be used in two ways, and you have used both. With `value` and
`onChange`, the page keeps the text. With neither, or with a `defaultValue`, the
input keeps it, and the page reads it at the end from the form. React calls the
first controlled and the second uncontrolled.

A component of yours can offer the same choice. This switch does:

```jsx playground
import { useState } from "react";

function Switch({ label, on, defaultOn = false, onChange }) {
  const [own, setOwn] = useState(defaultOn);
  const current = on === undefined ? own : on;

  function toggle() {
    if (on === undefined) setOwn(!current);
    onChange?.(!current);
  }

  return (
    <button type="button" role="switch" aria-checked={current} onClick={toggle}>
      {label}: {current ? "on" : "off"}
    </button>
  );
}

export default function App() {
  const [quiet, setQuiet] = useState(false);

  return (
    <>
      <Switch label="Dark" defaultOn />
      <Switch label="Quiet" on={quiet} onChange={setQuiet} />
      <button onClick={() => setQuiet(true)}>It is midnight</button>
    </>
  );
}
```

The page cannot reach the first switch, and does not need to. It owns the second
one, so "It is midnight" can turn it on.

Try to write the obvious version, `useState(on)`, and the midnight button stops
working. The first render copies the prop into the state, and later values of
the prop arrive to nobody. You met this copy before, with a price that never
changed.

Remove `onChange` from the second switch and click it. Nothing happens, and that
is correct: the page said that `quiet` is `false`, and it still is.

```exercise
star-rating
```

## Parts instead of props

Your app gets a page with tabs, and you write a component for them that takes an
array:

```jsx
<Tabs items={[{ title: "What to buy", content: <Shopping /> }]} />
```

Then one tab needs an icon. Another needs a number beside its title, and a third
should be disabled while something loads. Each wish becomes a field in the array
or a prop such as `renderTitle`, and `Tabs` grows with every page that uses it.

HTML solved this long ago. A `<select>` takes no array. You put `<option>`
elements inside it, and the two know about each other. Your components can do
that with a context:

```jsx
const ChoiceContext = createContext(null);

function Choice({ label, defaultValue, children }) {
  const [value, setValue] = useState(defaultValue);
  const choice = useMemo(() => ({ value, setValue }), [value]);

  return (
    <div role="group" aria-label={label}>
      <ChoiceContext value={choice}>{children}</ChoiceContext>
    </div>
  );
}

function Option({ value, children }) {
  const choice = useContext(ChoiceContext);

  return (
    <button
      type="button"
      aria-pressed={value === choice.value}
      onClick={() => choice.setValue(value)}
    >
      {children}
    </button>
  );
}
```

The page now decides what is inside an option, and `Choice` never hears about
it:

```jsx
<Choice label="Size" defaultValue="m">
  <Option value="s">Small</Option>
  <Option value="m">
    Medium <Badge>popular</Badge>
  </Option>
</Choice>
```

Use this when the parts share state and the page wants to arrange them. For a
component with a title and some text, two props are still the better choice.

Tabs need one more thing that a mouse never shows. With eight tabs, someone who
moves with the keyboard would press Tab eight times to get past them. So people
who use a keyboard expect one stop for the whole list, and the arrow keys inside
it. The W3C describes the keys for tabs, menus and other parts in its
[ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/). Look there before
you invent your own.

```exercise
tabs
```

Libraries such as Radix and React Aria are made of components like these, with
the keyboard and the screen reader already taken care of. Now that you have
written one, their documentation will look familiar: `asChild`, `value`,
`defaultValue`, `onValueChange`.
