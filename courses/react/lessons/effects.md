# Effects

You click on Ada and, before the card has loaded, on Grace. The heading changes
to Grace, the card shows Grace, and a second later it says Ada. At home you try
it ten times, and it never happens. It only happens on the train.

That card loads its user in an effect. Rendering must only compute what to show,
so work that reaches outside the component, such as a timer or a request, goes
in an effect that runs afterwards. This lesson starts with a page title and ends
with that card, once you have what it takes to explain it.

## useEffect

The tab of the browser should greet the person on the page. No JSX of yours
reaches that far, since the title is outside the part of the page that React
draws. So you set it yourself, once the component is on screen:

```jsx
import { useEffect, useState } from "react";

function Title({ name }) {
  useEffect(() => {
    document.title = `Hello, ${name}`;
  }, [name]);

  return <h1>{name}</h1>;
}
```

React runs that function after the first render. After later ones it looks at
the array, which lists every value from the component that the effect reads, and
runs the effect again when one of them changed. With an empty array it runs
once. Without an array it runs after every render.

## Cleanup

A counter goes up once per `interval`, and a button makes the interval shorter.
You press it, and the counter speeds up. You press it again to slow it down, and
it gets faster still:

```jsx
useEffect(() => {
  setInterval(() => setTicks((t) => t + 1), interval);
}, [interval]);
```

Each press changes `interval`, so the effect runs again and starts a timer. The
timers from before are still there, and all of them count. Nobody told the
browser to stop them.

An effect can say how to undo what it did. Return a function, and React calls it
before the next run of the effect, and also when the component leaves the
screen:

```jsx
useEffect(() => {
  const id = setInterval(() => setTicks((t) => t + 1), interval);
  return () => clearInterval(id);
}, [interval]);
```

Whatever an effect starts, its cleanup stops.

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

```exercise
ticker
```

## Effects run twice in development

You put a `console.log` in an effect, and it prints two lines. The array is
empty, so it should run once. You look for a second copy of the component and
find none.

This is React, and it does it on purpose. In Strict Mode, which a new project
turns on, a component that appears gets its effect, then the cleanup, then the
effect again. It happens only in development. With a good cleanup you see no
difference, apart from the extra line. Without one, a timer ticks at double
speed from the first second, and you find out before your users do. They would
meet the same bug the first time the component leaves and comes back.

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

So the card that went back to Ada had no cleanup. The answer for Ada was slow,
landed after the one for Grace and replaced it. At home both answers take a few
milliseconds and arrive in the order you clicked, so you never saw it.

A real app also wants errors, retries and a cache, so that going back to a user
does not load it again. Use your framework's data loading for that, or a library
such as TanStack Query. They solve this same race for you, and now you know what
they do.

```exercise
user-card
```
