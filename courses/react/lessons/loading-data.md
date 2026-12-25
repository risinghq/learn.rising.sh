# Loading data

You build a page of albums. A click opens an album, and an effect loads its
songs, with a cleanup and a `status`, as you learned. It works.

Then you use it for an evening. You open Blue, wait a second, and go back to the
list. You open Hejira, go back, and open Blue again. You wait another second for
songs you were reading a moment ago. In the network tab, the request for Blue is
there twice. The songs did not change. Why did the app forget them?

Because they were in the state of the album page, and that page was gone. State
lives as long as its component. The songs belong to the server, and they are
just as true when nobody is looking at them. So this lesson keeps them outside
of the components, and then finds a shorter way to show them.

## Keep the promise, not the answer

A cache is a `Map` that outlives the page:

```jsx
const answers = new Map();

async function getAlbum(id) {
  if (!answers.has(id)) answers.set(id, await fetchAlbum(id));
  return answers.get(id);
}
```

Going back to Blue is now free. But the page has a header with the title and a
list with the songs, and both call `getAlbum(1)` when it opens.

Guess first. How many requests does the server get?

1. One. The second call finds the answer in the map.
2. Two.
3. None, because both wait for the other.

<details data-answer="2">
<summary>Result</summary>

Two. The first call starts to wait before it has stored anything. When the
second one looks, the map is still empty.

</details>

What exists from the first moment is the promise. Put that in the map, and the
second call finds it, whether the answer is there or not. A promise can be
awaited many times, and it gives everyone the same answer.

There is one promise you do not want to keep, and that is a failed one. A cache
that remembers "offline" shows the error until the page is reloaded.

```exercise
request-cache
```

## Read a promise with use

With the promise in hand, the effect, the status and the cleanup are not needed.
React can wait for a promise by itself:

```jsx
import { Suspense, use } from "react";

function Songs({ albumPromise }) {
  const album = use(albumPromise);
  return <p>{album.songs.join(", ")}</p>;
}

<Suspense fallback={<p>Loading…</p>}>
  <Songs albumPromise={albums.get(1)} />
</Suspense>;
```

`use` returns the answer of the promise. While there is none, React stops
rendering `Songs` and shows the `fallback` of the closest `Suspense` around it.
When the answer arrives, it renders `Songs` again. So the line after `use` can
count on the album. There is no `if (loading)` in the component.

The word "again" matters. React starts `Songs` from the top, and `use` has to
get the same promise as before, now with its answer. Look at what happens when
it does not. Try it: this component makes a new promise each time it renders.
Open the Console and count.

```jsx playground
import { Suspense, use } from "react";

let requests = 0;

function fetchSongs() {
  requests = requests + 1;
  console.log(`request ${requests}`);
  return new Promise((resolve) => {
    setTimeout(() => resolve(["Carey", "River"]), 1000);
  });
}

function Songs() {
  const songs = use(fetchSongs());
  return <p>{songs.join(", ")}</p>;
}

export default function App() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Songs />
    </Suspense>
  );
}
```

Each answer makes React render `Songs`, which asks again and waits again. To
repair it, add `const songsPromise = fetchSongs();` above `Songs`, and pass
`songsPromise` to `use`. One request, and the songs appear.

So the promise comes from outside the component that waits for it: from a cache,
or from a component above the `Suspense`.

```exercise
fix-refetch
```

## When it fails

A promise can also fail, and `use` then throws the error, in the middle of a
render. If nobody catches an error thrown there, React removes the whole app.
The page is white, header and all, because one album did not load.

A `try` around `use` does not work. What catches it is a component above, called
an error boundary. It is the one thing in this course that needs a class, since
React has no hook for it:

```jsx
class Boundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <p>That went wrong</p> : this.props.children;
  }
}
```

It catches what the components inside it throw while they render. It does not
catch an error in a click handler, because React is not rendering then, and what
is on the page is still good. There, `try` and `catch` work as usual.

A message alone leaves the reader stuck, so offer a way to try again. That takes
two steps, and one is easy to forget: the boundary has to render its children
again, and the failed promise has to be out of the cache by then. If it is not,
the children throw the same error at once.

```exercise
error-boundary
```

Most projects take this component from a small package,
[react-error-boundary](https://github.com/bvaughn/react-error-boundary). It
works like yours, with more options.

## Keep the old page while the new one loads

You put the album page together with a cache, `use` and a boundary. Each click
on another album now blinks: the songs vanish, "Loading…" appears for a moment,
and the next songs come. The page jumps up and down each time.

The first time, there is nothing better to show. Later there is, the album that
is already open. Tell React that a change may wait:

```jsx
const [isPending, startTransition] = useTransition();

startTransition(() => setOpenId(id));
```

React renders the new album in the background. While that waits for its promise,
the old one stays on the page, and `isPending` is `true`, so you can dim it. Try
it: open the albums one after another. Then take `startTransition` away, so that
the button calls `setOpen(name)`, and do it again.

```jsx playground
import { Suspense, use, useState, useTransition } from "react";

const SONGS = {
  Blue: "Carey, River",
  Hejira: "Coyote, Amelia",
  Clouds: "Tin Angel",
};
const promises = new Map();

function loadSongs(name) {
  if (!promises.has(name)) {
    promises.set(
      name,
      new Promise((resolve) => setTimeout(() => resolve(SONGS[name]), 1000)),
    );
  }
  return promises.get(name);
}

function Songs({ name }) {
  return <p>{use(loadSongs(name))}</p>;
}

export default function App() {
  const [open, setOpen] = useState("Blue");
  const [isPending, startTransition] = useTransition();

  return (
    <>
      {Object.keys(SONGS).map((name) => (
        <button key={name} onClick={() => startTransition(() => setOpen(name))}>
          {name}
        </button>
      ))}
      <div style={{ opacity: isPending ? 0.4 : 1 }}>
        <h2>{open}</h2>
        <Suspense fallback={<p>Loading…</p>}>
          <Songs name={open} />
        </Suspense>
      </div>
    </>
  );
}
```

An album you have opened before appears at once. Its promise is in the map, and
it already has its answer.

And the race from the effects lesson, where a slow old answer replaced a new
one? It cannot happen here. No answer writes into a state. The page shows the
promise of the album that is open, and the others are only in the cache.

```exercise
album-browser
```

A cache of a real app has more questions to answer. How old may an answer be?
Should it be asked again when the user comes back to the tab? When should it be
thrown away? Libraries such as TanStack Query are that cache, with an answer for
each. And if you use a framework, look first at what it offers for loading data.
It can often start the request before your component is even there.
