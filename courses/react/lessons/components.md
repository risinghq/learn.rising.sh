# Components and props

A React interface is a tree of components. A component is a function that takes
its inputs, the props, and returns what the screen should show. This lesson
covers JSX, props and conditional output.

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

React shows nothing for `false`, `null` and `undefined`, but it shows numbers.
So `{unread && <p>…</p>}` puts a lone `0` on the page when `unread` is zero.
Compare first: `unread > 0`.

```exercise
greeting
```
