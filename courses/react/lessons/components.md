# Components and props

You read your last message, and a `0` appears at the bottom of the inbox. You
search the code for a zero and there is none. This is the line that draws that
part of the page:

```jsx
{
  unread && <p>{unread} unread</p>;
}
```

It reads well: when there are unread messages, show how many. To see where the
`0` comes from, you need to know what that line is, a piece of a component. A
component is a function that takes its inputs, the props, and returns what the
screen should show. A React interface is a tree of them.

You need to know JavaScript functions, objects and arrow functions.

## JSX

A component returns JSX: markup written inside JavaScript. A name that starts
with a capital letter is a component; a lower-case name is an HTML element:

```jsx
function Badge() {
  return <span className="badge">New</span>;
}

function Title() {
  return (
    <h1>
      Inbox <Badge />
    </h1>
  );
}
```

`class` is a JavaScript keyword, so JSX writes `className`. A component returns
one root. When there is no element to wrap the rest, use a fragment, `<>…</>`,
which adds nothing to the page.

## Props

The attributes you write on a component arrive as one object, its props.
Destructure the names you need:

```jsx
function Avatar({ name, size }) {
  return <img alt={name} width={size} src={`/avatars/${name}.png`} />;
}

<Avatar name="Ada" size={48} />;
```

Braces hold any JavaScript expression: a variable, a call, a template string. A
string prop can skip them, `name="Ada"`; a number needs them, `size={48}`. Props
flow down only. A component reads them and never changes them.

## Showing something or nothing

A component decides what to show with ordinary JavaScript. `&&` shows its right
side when the left side is true, and `? :` picks one of two:

```jsx
function Status({ online, unread }) {
  return (
    <>
      <p>{online ? "Online" : "Away"}</p>
      {unread > 0 && <p>{unread} unread</p>}
    </>
  );
}
```

The inbox had `unread &&` without the `> 0`. In JavaScript, `0 && x` is `0`, not
`false`. React shows nothing for `false`, `null` and `undefined`, but it shows
numbers, so the count itself landed on the page. Compare first: `unread > 0`.

```exercise
greeting
```

## Children

You write a `Card` with a title and a text. The next page needs a card with a
button, so it gets a `buttonText`. Then one with a picture, and one with two
buttons. Soon a card is used like this, and nobody can say what it looks like:

```jsx
<Card title="Inbox" text="3 unread" buttonText="Open" image={null} twoButtons />
```

Each prop is a guess about what a card may hold, and the next page always has
something else. So let the page write it. What stands between a component's tags
arrives as one more prop, `children`, and the card only decides where it goes:

```jsx
function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Card title="Inbox">
  <p>3 unread</p>
  <button>Open</button>
</Card>;
```

`Card` does not know what it holds, and it does not need to. Most layouts are
built this way: a page, a dialog and a sidebar take their content as children,
so one component serves every screen that needs that frame.

## A render must be pure

React calls your component whenever it needs the output. It may call it once,
ten times, or twice in a row for the same screen. So a component behaves like a
formula: the same props give the same JSX, and the call changes nothing outside
itself.

This component breaks the rule. It counts with a variable that lives outside the
function:

```jsx
let next = 0;

function Ticket({ name }) {
  next = next + 1;
  return (
    <li>
      {next}. {name}
    </li>
  );
}
```

The first render of three tickets shows 1, 2 and 3. Guess before you read on.
The parent's state changes, and React renders all three again. What do they
show?

1. 1, 2 and 3.
2. 4, 5 and 6.
3. 3, 3 and 3.

<details data-answer="2">
<summary>Result</summary>

The second. `next` kept its value from the first render, so the count goes on
from 3.

</details>

The same props gave different output, so the render is not pure. In development,
`<StrictMode>` calls each component twice on purpose to bring this out early,
and the same list shows 2, 4 and 6.

The number belongs in the props. The parent knows the position of each ticket
and can pass it down. The exercise below is this list, for you to fix.

A render may create new objects and arrays of its own. It must not change a
prop, a variable outside the component, or the page directly. Work with side
effects, such as a request or a timer, runs after the render, in event handlers
and effects, which a later lesson covers.

```exercise
fix-tickets
```
