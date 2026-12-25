# Dialogs and messages

A recipe has a Delete button, and you want to ask before it deletes. You put a
box in the recipe's card and place it over everything:

```css
.dialog {
  position: fixed;
  inset: 30% 20%;
  z-index: 10;
}
```

It opens under the page's header. The header has `z-index: 20`, so you give the
box 30. It is still under the header. You give it 9999. Nothing changes.

Then you find a rule that has nothing to do with dialogs. Cards grow a little
when they appear, so they have a `transform`. An element with a `transform`
forms a stack of its own, and a `z-index` inside it only counts there. The 9999
wins against everything in the card, and the card as a whole is still under the
header.

You could remove the animation. But the box has a second problem, which you find
when you press Tab: the focus walks through the page behind it, over buttons you
cannot see. This lesson uses what the browser has for both, and then shows
messages that appear without asking anything.

## A dialog the browser knows

HTML has a `<dialog>` element. It is not on the page until you open it, and it
can open in two ways. The attribute `open` only makes it visible, in its place.
The method `showModal()` does the rest:

- It draws the dialog above everything, whatever the `z-index` or the
  `transform` around it.
- It moves the focus into the dialog, and nothing behind it can be clicked or
  reached with Tab.
- It closes the dialog on Escape, and then puts the focus back where it was.

No prop calls a method, so this is a job for a ref, and an effect when a prop
decides:

```jsx
useEffect(() => {
  if (open) dialogRef.current.showModal();
  else dialogRef.current.close();
}, [open]);
```

Guess first. A page keeps `asking` in state and passes it as `open`. You click
Delete, which calls `setAsking(true)`, and the dialog opens. You press Escape,
and it closes. You click Delete again. What happens?

1. The dialog opens again.
2. Nothing.
3. React reports an error, because the dialog is already open.

<details data-answer="2">
<summary>Result</summary>

Nothing. The browser closed the element and told nobody, so `asking` is still
`true`. Setting it to `true` changes nothing, the component does not render, and
the effect does not run.

</details>

The element does tell you, if you listen. It fires `close` each time it closes,
for whatever reason.

Try it. Open the dialog, press Escape and open it again. It works. Then delete
`onClose` and do the same.

```jsx playground
import { useEffect, useRef, useState } from "react";

function Note({ open, onClose, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (open) dialogRef.current.showModal();
    else dialogRef.current.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} aria-label="Note" onClose={onClose}>
      {children}
    </dialog>
  );
}

export default function App() {
  const [reading, setReading] = useState(false);

  return (
    <>
      <button onClick={() => setReading(true)}>Read the note</button>
      <p>The page thinks the note is {reading ? "open" : "closed"}.</p>
      <Note open={reading} onClose={() => setReading(false)}>
        <p>Buy milk. Press Escape to close this.</p>
      </Note>
    </>
  );
}
```

Ask only before something that cannot be undone. People who see a question on
every click stop reading it. When you can bring the recipe back, delete it at
once and show a message with an Undo button instead.

```exercise
confirm-dialog
```

## A portal moves the elements

Not everything that floats is a dialog. A menu or a small message should leave
the rest of the page usable, so `showModal` is wrong for it. Yet a card with
`overflow: hidden` cuts off what sticks out of it, and its `transform` holds the
`z-index` back as before.

`createPortal` renders children into another element of the page. The component
stays where it is:

```jsx
import { createPortal } from "react-dom";

function Menu({ children }) {
  return createPortal(<div className="menu">{children}</div>, document.body);
}
```

In the inspector, the menu is at the end of `<body>`, outside every card. For
React it is still inside the component that rendered it: it reads the same
contexts, and it leaves the page when that component does.

Its events are still inside too. In the next example, the button is at the end
of the page, and the `<div>` with the counter is somewhere above it. Before you
click, decide whether the counter hears it.

```jsx playground
import { useState } from "react";
import { createPortal } from "react-dom";

export default function App() {
  const [heard, setHeard] = useState(0);

  return (
    <div onClick={() => setHeard(heard + 1)}>
      <p>Clicks this box heard: {heard}</p>
      {createPortal(<button>A button outside the box</button>, document.body)}
    </div>
  );
}
```

It does. React passes an event up through the components, from the button to the
`<div>` that rendered it. Most of the time that is what you want. When it is
not, `event.stopPropagation()` ends the trip.

```exercise
fix-double-submit
```

## A message nobody hears

After a save, "Saved" appears in a corner for a few seconds. People call it a
toast. If you see the corner, you know what happened. A screen reader reads what
has the focus, and the focus is still on the button.

An element with `aria-live="polite"` is watched. When its content changes, the
screen reader says the new text as soon as it is quiet:

```jsx
<section aria-label="Messages" aria-live="polite">
  {toasts.map((toast) => (
    <Toast key={toast.id} {...toast} />
  ))}
</section>
```

It has to be on the page before the text arrives. If you render the section
together with its first message, there was nothing to watch, and many screen
readers stay silent. So render it empty, and leave it there.

`role="alert"`, which you used for the form's errors, interrupts what is being
read. Keep it for what cannot wait.

Then there is the time. Five seconds are enough to read "Saved", and too few to
read a sentence, move to a button and press it. So the message waits while
somebody is on it, with the pointer or with the focus. And if a message is the
only place that says a payment failed, a timer must not remove it.

The exercise is modeled on [sonner](https://github.com/emilkowalski/sonner), a
small library for this. Its source is short, and after the exercise you can read
most of it.

```exercise
toasts
```
