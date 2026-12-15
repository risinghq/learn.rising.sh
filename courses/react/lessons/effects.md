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

Note `setTicks((t) => t + 1)`. The effect runs once per `interval`, so a plain
`setTicks(ticks + 1)` would read the `ticks` of the render that started it, and
the count would stick at one.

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

Try it. The counter ticks while the effect is alive. Change the delay to `250`
and the count speeds up without a second timer.

```jsx playground
import { useEffect, useState } from "react";

export default function App() {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTicks((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{ticks} seconds</p>;
}
```

Now two exercises. `ticker` counts on a timer you can change. `user-card` loads
a user and ignores answers that arrive late.

```exercise
ticker
user-card
```
