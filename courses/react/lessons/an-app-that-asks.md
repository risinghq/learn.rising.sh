# An app that asks a server

The trip was yours alone: every number in it came from your keyboard. Most apps
show what someone else knows. In this lesson you build one that searches a
library of millions of books, and keeps a list of those you want to read.

There is little new in it. You have written a cache, a boundary, a debounce and
a list that survives a reload. What is new is that they meet, and three things
go wrong where they do.

## The blink that came back

You type "dune", and the books appear. You type "emma". The old books should
stay until the new ones are there, so the search is set in a transition. They
vanish anyway, and "Searching…" takes their place.

You check the transition. It is there, and `isPending` turns `true`. You take
parts away, one at a time, until the blink is gone. It goes with the `key`:

```jsx
<ErrorBoundary key={query}>
  <Suspense fallback={<p>Searching…</p>}>
    <Results booksPromise={booksPromise} />
  </Suspense>
</ErrorBoundary>
```

But you had a reason for that key. Without it, one failed search leaves its
error on the page, and every later search shows the same error.

Guess first. What is wrong with this order?

1. An error boundary must always be inside a `Suspense`.
2. The key makes a new `Suspense` as well, and a new one has nothing old to
   show.
3. A transition does not work with a key.

<details data-answer="2">
<summary>Result</summary>

The second. A new key starts everything below it over, not only the component it
is written on. A transition keeps what a `Suspense` already shows, and this one
has just been made.

</details>

So the `Suspense` goes outside, where it stays, and the boundary with its key
goes inside. The two pieces are the same. Only their order changed.

## The request nobody sent

The server is down for a moment. The search for "dune" fails, and the page says
so. You start to type something else. The network tab shows a request for
"dune", and another one, one for each key you press.

No line of your code sends a request when a key is pressed. This one does it,
though:

```jsx
<Results booksPromise={cache.get(query)} />
```

It runs in every render, and each key renders the page. While the cache has the
promise, that costs nothing. But the cache drops a promise that failed, which
you wanted, and so the next render finds nothing and asks again.

You could keep failed promises, and then "Try again" would do nothing. The
better question is when the page should ask. It should ask when the search
changes and when someone presses "Try again", and both are events. So get the
promise there, and put it in state beside the query:

```jsx
function searchFor(query) {
  const booksPromise = cache.get(query);
  startTransition(() => setSearch({ query, booksPromise }));
}
```

Rendering now reads a promise and never asks for one.

## Build it

In your project, pull the exercise as you did with the trip, from the `src`
folder:

```sh
rising pull react/book-search
```

Work with the tests first. They play the server, so they can answer late, out of
order or not at all, which a real one does only when you are not looking.

```exercise
book-search
```

## Ask a real library

Open Library lets any page search its catalog, without an account. The answer
has another shape than your component wants, so one function sits in between.
Put it in `src/App.jsx`:

```jsx
import { BookSearch } from "./react/book-search/book-search.jsx";

async function searchBooks(text) {
  const params = new URLSearchParams({
    q: text,
    fields: "key,title,author_name",
    limit: 10,
  });
  const response = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!response.ok) throw new Error(`The server said ${response.status}`);

  const { docs } = await response.json();
  return docs.map((book) => ({
    id: book.key,
    title: book.title,
    author: book.author_name?.[0] ?? "unknown author",
  }));
}

export default function App() {
  return <BookSearch searchBooks={searchBooks} />;
}
```

The line with `response.ok` is easy to leave out. `fetch` fails only when no
answer comes. "500, something broke" is an answer, and without that line your
app would look for books in an error page.

`URLSearchParams` writes the text so that it is safe in an address. Search for
`war & peace` and look at the request: the `&` is there as `%26`, or the server
would have searched for "war".

Now try to break it. In the developer tools, set the network to a slow
connection and type fast. Then set it to offline, search, go online again and
press "Try again". Your tests have been there before you.
