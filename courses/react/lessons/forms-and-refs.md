# Forms and refs

You are adding up the costs of a trip. You type "Taxi" and 30, press Enter, and
the page blinks. The list is empty, and so are the fields. No error appears. The
only thing that changed is the address:

```text
http://localhost:5173/?what=Taxi&amount=30
```

That address is the clue. The browser found a form, collected its fields and
loaded the page again with them, as it did long before React. The new page
started with fresh state. This lesson takes the form back from the browser,
reads what is in it, and then reaches for something props and state cannot do:
putting the cursor where the user needs it.

## A form submits itself

A `<form>` submits when the user clicks a button inside it, and also when they
press Enter in a field. Handle both in one place, `onSubmit`, and tell the
browser not to load a page:

```jsx
function handleSubmit(event) {
  event.preventDefault();
  onAdd({ what, amount });
}

<form onSubmit={handleSubmit}>
  <label>
    What
    <input value={what} onChange={(e) => setWhat(e.target.value)} />
  </label>
  <button>Add</button>
</form>;
```

It is tempting to leave `<form>` out and put `onClick` on the button. The reload
is gone, and so is Enter, which many people use without thinking about it.

Every button in a form submits it unless you say otherwise. A Cancel button, or
one that clears a field, needs `type="button"`.

React can also run the submit for you. Pass a function as the form's `action`,
and React calls it with the values of the named fields, prevents the reload and
empties the fields when it is done:

```jsx
function add(formData) {
  onAdd({ what: formData.get("what") });
}

<form action={add}>
  <input name="what" aria-label="What" />
  <button>Add</button>
</form>;
```

Those fields have no state, so nothing on the page can react while the user
types. That is fine for a form you read once at the end. Keep the value in state
when the page needs it earlier, as the search in the lists lesson did.

## Every field holds text

Guess first. A form adds up two amounts the user typed, 30 and 12.5. `amounts`
holds what the fields gave:

```jsx
const total = amounts.reduce((sum, amount) => sum + amount, 0);
```

What does the page show?

1. 42.5
2. 03012.5
3. `NaN`

<details data-answer="2">
<summary>Result</summary>

The second. The fields gave `"30"` and `"12.5"`, two strings. `0 + "30"` is
`"030"`, and the next `+` joins again.

</details>

A field's value is a string, also with `type="number"`. Convert it once, where
the form is submitted, so the rest of the app only sees numbers. Then check what
you got. `Number("ten")` is `NaN`, and `Number("")` is `0`, so an empty field
looks like a free taxi.

`NaN > 0` is false, so one comparison refuses the text, the empty field and the
negative amounts:

```jsx
if (!(Number(amount) > 0)) {
  setError("Enter an amount above zero");
  return;
}
```

Money has one more surprise. JavaScript cannot hold most decimals exactly, and
`0.1 + 0.2` is `0.30000000000000004`. Count whole cents instead, and turn them
into text only to show them. The conversion needs `Math.round`, because
`19.99 * 100` is `1998.9999999999998`:

```jsx
const cents = Math.round(Number(amount) * 100);
const text = (cents / 100).toFixed(2);
```

```exercise
fix-tip-jar
```

## A ref reaches the page

After Add, the user wants to type the next expense, but the cursor is still on
the button. You can clear a field by changing its state. No prop or state moves
the cursor. That takes a call to the element itself, `input.focus()`, so you
need the element.

`useRef` returns an object with one property, `current`. Pass it to an element
as `ref`, and React puts the DOM element in it:

```jsx
import { useRef, useState } from "react";

function ExpenseForm({ onAdd }) {
  const [what, setWhat] = useState("");
  const whatRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    onAdd(what);
    setWhat("");
    whatRef.current.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={whatRef}
        aria-label="What"
        value={what}
        onChange={(e) => setWhat(e.target.value)}
      />
      <button>Add</button>
    </form>
  );
}
```

React fills `current` after it has put the element on the page, so during the
first render it is still `null`. Read a ref in a handler or an effect, never
while rendering.

The same call helps when a form is wrong. Show the message in an element with
`role="alert"`, so a screen reader says it, and move the focus to the field that
needs fixing.

Use a ref for what the DOM only offers as a call: focus, scrolling, playing a
video, measuring an element. Leave the content to React. If you write text into
an element through a ref, the next render may write over it.

```exercise
guest-form
```

## A ref remembers without rendering

A ref can hold any value, not only an element. React keeps the same object for
as long as the component is on the page, and changing `current` renders nothing.

This button says "Copied" for two seconds. A second click has to cancel the
first timer, so the component must remember its id:

```jsx
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  function handleClick() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return <button onClick={handleClick}>{copied ? "Copied" : "Copy"}</button>;
}
```

A plain variable would start over on each render, and the click renders. State
would keep the id, and render once more for a number nobody sees.

Now the other way round. The button below adds 1 to a ref and shows it. You
click it three times. What does it say?

1. Ref: 3
2. Ref: 0
3. Ref: 1

<details data-answer="2">
<summary>Result</summary>

The second. The ref holds 3, but nothing told React to render, so the page still
shows what it read the first time.

</details>

Try it. Click the first button three times, then the second one once. The second
button changes state, so the component renders, and the ref's 3 appears.

```jsx playground
import { useRef, useState } from "react";

export default function App() {
  const ref = useRef(0);
  const [count, setCount] = useState(0);

  return (
    <>
      <button onClick={() => (ref.current = ref.current + 1)}>
        Ref: {ref.current}
      </button>
      <button onClick={() => setCount(count + 1)}>State: {count}</button>
    </>
  );
}
```

This playground reads a ref while rendering, to show what goes wrong. If the
page shows a value, it belongs in state. If only your handlers and effects need
it, a ref is enough.

```exercise
fix-stopwatch
```
