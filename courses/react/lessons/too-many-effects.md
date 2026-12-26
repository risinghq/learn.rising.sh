# Effects that run too often

Someone opens a chat room and types a message. They never leave the room, and
the screen looks fine. This is what the server wrote while they typed "hey":

```text
open wss://chat.dev/general
close wss://chat.dev/general
open wss://chat.dev/general
close wss://chat.dev/general
open wss://chat.dev/general
close wss://chat.dev/general
open wss://chat.dev/general
```

The effect that connects has its cleanup, and its dependencies are listed. It
still ran four times, once for the first render and once per letter. This lesson
covers effects that run when they should not: some need other dependencies, and
some should not be effects at all.

## Dependencies that change every render

React compares each dependency with `Object.is`. Here is the effect behind that
log. `Chat` also keeps the message in state, so each letter renders it:

```jsx
function Chat({ room }) {
  const [message, setMessage] = useState("");
  const options = { room, retries: 3 };

  useEffect(() => {
    const connection = connect(options);
    return () => connection.close();
  }, [options]);

  return <input value={message} onChange={(e) => setMessage(e.target.value)} />;
}
```

`options` holds the same room every time, but it is a new object on every
render, and `Object.is` compares the objects, not what they hold. A function
written in the component behaves the same way. So the effect runs after every
render: its cleanup closes the connection, and the effect opens another.

Make the object inside the effect and depend on the plain values it reads:

```jsx
useEffect(() => {
  const connection = connect({ room, retries: 3 });
  return () => connection.close();
}, [room]);
```

A string equals itself on every render, so the effect now runs only when `room`
changes.

```exercise
fix-reconnect
```

## When a dependency is missing

It is tempting to stop the reconnects by emptying the array. The log goes quiet
at once:

```jsx
useEffect(() => {
  const connection = connect({ room, retries: 3 });
  return () => connection.close();
}, []);
```

The user moves from `general` to `music`, so `room` changes. What happens?

1. The chat reconnects to `music`, because the effect reads `room`.
2. The heading says `music`, and the chat stays connected to `general`.
3. React throws an error, because `room` is not in the array.

<details data-answer="2">
<summary>Result</summary>

The second. The array is all React looks at, and an empty one never changes. The
messages of `general` appear under the heading `music`.

</details>

React does not read your effect to find out what it uses, but a linter does. The
rule is called `exhaustive-deps`, and it comes with the linter that Vite sets up
in a new React project. It reports both mistakes in this lesson:

```text
React Hook useEffect has a missing dependency: 'room'
React hook useEffect depends on `options`, which changes every render
```

The array is not where you choose when an effect runs. It lists what the effect
reads. When it runs too often, change the code so that it reads less, and the
array gets shorter by itself.

## You might not need an effect

A search page says "3 results for tea" and lists coffee under it. It lasts for
one render, too short to read, but a test that looked at every render caught it.
The list is kept in state, and an effect brings it up to date:

```jsx
const [shown, setShown] = useState(items);
useEffect(() => {
  setShown(items.filter((item) => item.includes(query)));
}, [items, query]);
```

An effect runs after React has written a render to the page. So every change of
`query` costs two renders: one with the new `query` and the old `shown`, then a
second when the effect sets `shown`.

The list depends only on `items` and `query`, and both are there while the
component renders. Compute it on the spot, and there is no copy that can be
late:

```jsx
function Results({ items, query }) {
  const shown = items.filter((item) => item.includes(query));
  return <List items={shown} />;
}
```

We measured it with a filter over 1,000 rows, React 19 in production, on a 2017
laptop CPU. Computed during render, each keystroke took one commit and about
0.65 ms of rendering. Through the effect it took two commits and about 0.9 ms.
The time is the smaller cost. The larger one is the page that says tea and shows
coffee.

A click needs no effect either. When a user presses Send, send the message in
the click's handler. An effect that waits for a `sent` flag to turn true runs
because of a render, and it cannot tell which click it is answering.

Use an effect only to reach outside React because something is on screen: a
timer, a subscription, a request for what the page shows, the page title. If you
can compute it from what you already have, compute it.

```exercise
fix-derived-effect
```
