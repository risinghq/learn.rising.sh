# Effects

Rendering must only compute what to show. Work that reaches outside the
component, such as a timer or a request, belongs in an effect. This lesson
covers `useEffect`, its dependencies and its cleanup.

## useEffect

`useEffect` takes a function that React runs after the component is on screen:

```jsx
import { useEffect, useState } from "react";

function Title({ name }) {
  useEffect(() => {
    document.title = `Hello, ${name}`;
  }, [name]);

  return <h1>{name}</h1>;
}
```

The array lists every value from the component that the effect reads. React runs
the effect after the first render, and again after a render where one of those
values changed. An empty array runs it once. No array runs it after every
render.

## Cleanup

An effect can return a function. React calls it before the next run of the
effect and when the component leaves the screen:

```jsx
useEffect(() => {
  const id = setInterval(() => setTicks((t) => t + 1), interval);
  return () => clearInterval(id);
}, [interval]);
```

Without the cleanup, each change of `interval` would start another timer and
leave the old one running. Whatever an effect starts, its cleanup stops.

Guess first. You replace `setTicks((t) => t + 1)` with `setTicks(ticks + 1)` and
change nothing else. What does the counter do?

1. It counts as before.
2. It shows 1 and stays there.
3. It counts twice as fast.

<details data-answer="2">
<summary>Result</summary>

The second. The timer still fires, but each time it sets the same value, 0 + 1.

</details>

That is why the timer uses `setTicks((t) => t + 1)`. The effect runs once per
`interval`, so a plain `setTicks(ticks + 1)` would read the `ticks` of the
render that started it, and the count would stick at one.

Try it. Press the button and the count speeds up, with one timer running. Then
delete the `return` line and press it a few times: every old timer keeps
counting.

```jsx playground
import { useEffect, useState } from "react";

export default function App() {
  const [ticks, setTicks] = useState(0);
  const [delay, setDelay] = useState(1000);

  useEffect(() => {
    const id = setInterval(() => setTicks((t) => t + 1), delay);
    return () => clearInterval(id);
  }, [delay]);

  return (
    <>
      <p>{ticks} ticks</p>
      <button onClick={() => setDelay(delay === 1000 ? 250 : 1000)}>
        Every {delay} ms
      </button>
    </>
  );
}
```

## Loading data

A request is the same pattern: start it in the effect, and make the cleanup
ignore its answer when it arrives too late. A user can pick another id while the
first request is still on its way:

```jsx
useEffect(() => {
  let current = true;
  fetchUser(id).then((user) => {
    if (current) setUser(user);
  });
  return () => {
    current = false;
  };
}, [id]);
```

When `id` changes, React runs the cleanup of the old effect first, so the old
request can no longer write its answer.

The network does not promise order. Below, you pick users 1, 2 and 3 in quick
succession, and the first request is the slowest. Drag the time and watch which
answer the card shows, first without the cleanup, then with it:

```figure
request-race
```

Without the cleanup the last answer to land wins, whichever user it belongs to.
With it only the answer for the current `id` can reach the state.

A real app also wants errors, retries and a cache, so that going back to a user
does not load it again. Use your framework's data loading for that, or a library
such as TanStack Query. They solve this same race for you, and now you know what
they do.

## You might not need an effect

An effect runs after React has written a render to the page. A value that
depends only on props or state does not need one; compute it while rendering:

```jsx
function Results({ items, query }) {
  const shown = items.filter((item) => item.includes(query));
  return <List items={shown} />;
}
```

The version with an effect keeps a copy in state and syncs it:

```jsx
const [shown, setShown] = useState(items);
useEffect(() => {
  setShown(items.filter((item) => item.includes(query)));
}, [items, query]);
```

It looks harmless, but every change of `query` now costs two renders: one with
the new `query` and the old `shown`, then a second when the effect sets `shown`.
We measured it with a filter over 1,000 rows, React 19 in production, on a 2017
laptop CPU. Computed during render, each keystroke took one commit and about
0.65 ms of rendering. Through the effect it took two commits and about 0.9 ms.
The worse cost is the first of the two renders. For a moment `query` and `shown`
disagree, and any code that reads both sees a list that does not match the
query.

Use an effect only to reach outside React: a timer, a subscription, a request,
the page title. If you can compute it from what you already have, compute it.

## Effects run twice in development

In Strict Mode, React runs every effect, its cleanup and the effect again when
the component first appears. It does this only in development, to show you a
missing cleanup. A timer without one ticks at double speed; a request fires
twice, and without the `current` guard both answers land. If an effect breaks
when React runs it twice, the cleanup is wrong, and users would hit the same bug
the first time the component leaves and comes back.

## Dependencies that change every render

React compares each dependency with `Object.is`. An object or a function made
during render is new on every render, so an effect that depends on one runs
after every render:

```jsx
function Chat({ room }) {
  const options = { room, retries: 3 };
  useEffect(() => {
    const connection = connect(options);
    return () => connection.close();
  }, [options]);
}
```

Each render closes the connection and opens another, even when `room` did not
change. Make the object inside the effect and depend on the plain values it
reads:

```jsx
useEffect(() => {
  const connection = connect({ room, retries: 3 });
  return () => connection.close();
}, [room]);
```

`ticker` counts on a timer you can change. `user-card` loads a user and ignores
answers that arrive late. `fix-derived-effect` removes an effect that only
copies state, and `fix-reconnect` stops a chat from reconnecting on every
render.

```exercise
ticker
user-card
fix-derived-effect
fix-reconnect
```
