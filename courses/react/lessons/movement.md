# Things that move

You are packing for a trip, with a list on your phone. You tap "Passport", and
it is gone. In its place is "Socks". You tap again, to undo whatever you did,
and now "Socks" is gone too.

Nothing was lost. The list keeps packed things at the bottom, so the passport
went there, and the rest moved up, all in one frame. The page was right and you
could not follow it. Had the row travelled down, you would have seen where it
went.

That is what movement on a page is good for. It answers "where did it go?" and
"where did this come from?". This lesson adds it to things that change, things
that leave and things that change places.

## Between two looks

A switch is the easy case. The element stays on the page and only looks
different, so CSS can do all of it. Give the property a `transition`, and the
browser draws the steps between the old value and the new one:

```css
.knob {
  transition: transform 200ms ease-out;
}
```

React has no part in this. It changes one attribute and is done, and no
component renders while the knob slides.

Try it. Click the switch, then click it twice, fast. The knob turns round on its
way and goes back from where it is.

```jsx playground
import { useState } from "react";

export default function App() {
  const [on, setOn] = useState(false);

  return (
    <button
      className="switch"
      aria-pressed={on}
      aria-label="Airplane mode"
      onClick={() => setOn(!on)}
    >
      <span className="knob" />
    </button>
  );
}
```

```css playground
.switch {
  width: 5rem;
  padding: 0.25rem;
  border: 2px solid #3d36d6;
  border-radius: 2rem;
  background: white;
}

.switch[aria-pressed="true"] {
  background: #c9c6fa;
}

.knob {
  display: block;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: #3d36d6;
  transition: transform 200ms ease-out;
}

.switch[aria-pressed="true"] .knob {
  transform: translateX(2.25rem);
}

.switch:focus-visible {
  outline: 3px solid darkorange;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .knob {
    transition: none;
  }
}
```

The knob moves with `transform`, not with `margin-left`. A margin can push other
things around, so the browser has to lay out the page again for every step. A
transform only changes where the element is drawn. The same is true of
`opacity`, and with those two you get a long way.

## Gone before it can leave

A note says "Saved" and has a button to dismiss it. You want it to fade out, so
you give it a transition on `opacity`, and it still disappears at once.

There is nothing left to fade. `{open && <Note />}` becomes `false`, React takes
the element off the page, and a transition needs an element. So the note has to
stay a little longer than your state says. First you mark it as leaving, and
when the browser reports that the transition is over, you remove it:

```jsx
function Note({ text, onGone }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <div className={leaving ? "note leaving" : "note"} onTransitionEnd={onGone}>
      {text}
      <button onClick={() => setLeaving(true)}>Dismiss</button>
    </div>
  );
}
```

It works on your machine. Then two reports come in. One says that the note goes
away when the pointer only passes over the button. The other says that it does
not go away at all.

The first person has the same page as you. The button changes its color when you
point at it, with a transition of its own. The end of that one is an event too,
and like a click it travels up from the button to the note.

The second person gets dizzy from things that slide, and has told their system
to reduce motion. Your stylesheet respects that and turns the transition off. So
no transition ends, no event comes, and the note waits for it forever.

```exercise
fix-stuck-note
```

## Let the browser take two pictures

For the packing list even that is not enough. The row that moves is one thing,
but all the rows under it move too, and none of them knows how far.

Browsers can help with this. They take a picture of the page before a change and
one after it, and move every part from its old place to its new one. React does
the asking. You say which parts to follow, with `ViewTransition`, and which
changes to show, with `startTransition`:

```jsx
import { startTransition, ViewTransition } from "react";

const list = rows.map((row) => (
  <ViewTransition key={row.id}>
    <li>{row.name}</li>
  </ViewTransition>
));

startTransition(() => setPacked(next));
```

A row that is new fades in, a row that is removed fades out, and nobody had to
write "leaving". React keeps the picture of the old row, so your state can say
that it is gone.

Try it. Tap a few things. Then take `startTransition` away, so that the button
calls `toggle(name)` alone, and tap again.

```jsx playground
import { startTransition, useState, ViewTransition } from "react";

const THINGS = ["Passport", "Socks", "Charger", "Book", "Umbrella"];

export default function App() {
  const [packed, setPacked] = useState([]);

  function toggle(name) {
    setPacked((names) =>
      names.includes(name) ? names.filter((n) => n !== name) : [...names, name],
    );
  }

  const rows = [...THINGS.filter((n) => !packed.includes(n)), ...packed];

  return (
    <ul>
      {rows.map((name) => (
        <ViewTransition key={name}>
          <li>
            <button
              aria-pressed={packed.includes(name)}
              onClick={() => startTransition(() => toggle(name))}
            >
              {name}
            </button>
          </li>
        </ViewTransition>
      ))}
    </ul>
  );
}
```

```css playground
ul {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

button {
  width: 100%;
  padding: 0.5rem 1rem;
  border: 2px solid #3d36d6;
  border-radius: 0.5rem;
  background: white;
  color: #1c1858;
  font: inherit;
  text-align: left;
}

button[aria-pressed="true"] {
  background: #e4e2fd;
  text-decoration: line-through;
}

button:focus-visible {
  outline: 3px solid darkorange;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

A change outside `startTransition` is one that cannot wait, so React shows it at
once and nothing moves. You will want that for typing. A list that slides around
on every letter is hard to read.

Two more things decide whether you see anything. The `key` goes on
`ViewTransition`, now the outermost element of the row, and it has to be the
name or id of the thing: with the index, React believes that every row stayed
where it was. And for a row to fade in or out, `ViewTransition` goes around the
`<li>`, not inside it.

`startTransition` has a second use, for pages that wait for data. That comes in
the next unit.

## For someone who gets dizzy

Look at the last rule in both stylesheets. Neither the browser nor React turns
the movement off for people who asked for less of it. You do, with
`prefers-reduced-motion`. The rows then change places at once, as they did
before.

You can try it without changing your system. In Chrome's developer tools, open
the Rendering panel and choose `prefers-reduced-motion: reduce`.

Less movement does not have to mean none. A color that fades makes nobody dizzy,
and it still says that something happened.

Before you add any of this, say in one sentence what the movement tells the
reader. "The passport went to the bottom" is a good one. When you cannot find
the sentence, leave the thing still. A menu that somebody opens fifty times a
day should just open.

```exercise
packing-list
```
