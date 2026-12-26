# What JSX turns into

You want to greet the user and write `<p>Hello, {user}</p>`. The page is white,
and the console says:

```text
Objects are not valid as a React child (found: object with keys {name})
```

Right, `user` is an object, and you meant `user.name`. That is repaired quickly.
But look at the line below it, which works: `<p>Hello, {badge}</p>`, where
`badge` is `<Badge />`. You log `badge`, to see what it is, and it is an object
as well.

So React takes one object and refuses another. This lesson looks at that object.
It is what your components return, and once you have seen it, a good part of
React stops being magic.

## An element is a note

Try it. This page shows what is inside a piece of JSX. Change the JSX, add an
attribute or a tag, and see what changes in the object.

```jsx playground
const element = (
  <h1 className="big">
    Hello, <em>Ana</em>
  </h1>
);

function show(node) {
  if (!node?.props) return node;
  const { children, ...rest } = node.props;
  const type = node.type.name ?? node.type;
  return { type, props: { ...rest, children: inside(children) } };
}

function inside(children) {
  return Array.isArray(children) ? children.map(show) : show(children);
}

export default function App() {
  return <pre>{JSON.stringify(show(element), null, 2)}</pre>;
}
```

There is no heading in there, nothing that the browser knows how to draw. It is
a note that says what you want: an `h1`, with this class, and these things
inside. React calls such an object an element. The build tool turns each tag
into a call that returns one, and what stands between the tags goes into
`props.children`.

That is why JSX fits wherever a value fits. You can put it in a variable, return
it from a function, or keep it in an array.

For a component, the note is just as short. The `type` of `<Badge count={3} />`
is not a text but the function itself, `Badge`, and its props are
`{ count: 3 }`.

Guess first. `Badge` has a `console.log` in it. You write this line, and do
nothing else with `badge`:

```jsx
const badge = <Badge count={3} />;
```

What is in the console?

1. One line, because `<Badge />` calls the function.
2. Nothing.

<details data-answer="2">
<summary>Result</summary>

Nothing. You wrote a note that says "a `Badge` with 3 goes here". React calls
the function when it gets to that note, and nobody has given it to React.

</details>

This is the difference between `<Badge count={3} />` and `Badge({ count: 3 })`.
With the first, React makes the call. So it knows that there is a `Badge` at
that place, and it can keep things for it, which is what the next lesson is
about.

## From notes to a page

Now you can say what React does with your app. It gets one element, `<App />`.
Its type is a function, so React calls it, and gets more elements. Some have a
function as their type, and it calls those too. It goes on until only tags and
texts are left, and those are what the browser can draw.

Along the way it follows a few rules that you have met:

- A text or a number becomes text. That is where the `0` in the inbox came from.
- `false`, `null` and `undefined` become nothing. That is why `&&` works.
- An array becomes its items, one after the other.
- Any other object is an error, the one at the top of this page.

It is less work than it sounds. You can write it yourself, in about twenty lines
that return the page as a text of HTML. React has a function that does the same,
called `renderToString`, and servers use it to send a page that is already
drawn.

```exercise
to-html
```

## And when something changes

A text of HTML is enough for the first time. What does React do when a click
changes a number in the middle of the page?

It could throw the page away and draw the new one. Then the field you are typing
in would be gone, and a new, empty one would stand in its place. So React does
something else. It calls the component again and gets new notes, which costs
little, because they are only objects. It compares them with the notes from
before. Where both say `h1` with the same text, it leaves the page alone. Where
the text is another, it changes that text, and nothing around it.

To compare, it has to know which old note belongs to which new one. It goes by
the place in the tree and by the type. Keep that in mind. Two of the odd things
you will see later, a note that sticks to the wrong person in a list and a
message left in the wrong chat, come from this one rule.
