import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useTransition,
} from "react";

const STORAGE_KEY = "reading-list";

function createCache(load) {
  const promises = new Map();

  function get(key) {
    if (promises.has(key)) return promises.get(key);

    const promise = load(key);
    promises.set(key, promise);
    promise.catch(() => promises.delete(key));
    return promise;
  }

  return { get };
}

class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div role="alert">
        <p>The search did not work</p>
        <button onClick={this.props.onRetry}>Try again</button>
      </div>
    );
  }
}

function useReadingList() {
  const [books, setBooks] = useState(
    () => JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  function toggle(book) {
    setBooks((old) =>
      old.some(({ id }) => id === book.id)
        ? old.filter(({ id }) => id !== book.id)
        : [...old, book],
    );
  }

  return [books, toggle];
}

function Books({ name, books, children }) {
  return (
    <ul aria-label={name}>
      {books.map((book) => (
        <li key={book.id}>
          <span>
            {book.title}, {book.author}
          </span>
          {children(book)}
        </li>
      ))}
    </ul>
  );
}

function Results({ query, booksPromise, saved, onToggle }) {
  const [books, setBooks] = useState(null);

  useEffect(() => {
    booksPromise.then(setBooks, () => {});
  }, [booksPromise]);

  if (books === null) return <p>Searching…</p>;
  if (books.length === 0) return <p>No books found for “{query}”</p>;

  return (
    <Books name="Results" books={books}>
      {(book) => (
        <button
          aria-pressed={saved.some(({ id }) => id === book.id)}
          onClick={() => onToggle(book)}
        >
          Save {book.title}
        </button>
      )}
    </Books>
  );
}

export function BookSearch({ searchBooks, pause = 300 }) {
  const [cache] = useState(() => createCache(searchBooks));
  const [text, setText] = useState("");
  const [search, setSearch] = useState({ query: "", id: 0 });
  const [isPending, startTransition] = useTransition();
  const [saved, toggle] = useReadingList();

  // Asks here and not while rendering, or each render after a failure would ask again.
  const searchFor = useCallback(
    (query) => {
      const booksPromise = query === "" ? null : cache.get(query);
      startTransition(() =>
        setSearch(({ id }) => ({ query, booksPromise, id: id + 1 })),
      );
    },
    [cache],
  );

  useEffect(() => {
    const timer = setTimeout(() => searchFor(text.trim()), pause);
    return () => clearTimeout(timer);
  }, [text, pause, searchFor]);

  return (
    <>
      <label>
        Search books
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>

      <div aria-busy={isPending}>
        {search.query === "" ? (
          <p>Type a title or an author</p>
        ) : (
          <Suspense fallback={<p>Searching…</p>}>
            <ErrorBoundary onRetry={() => searchFor(search.query)}>
              <Results
                query={search.query}
                booksPromise={search.booksPromise}
                saved={saved}
                onToggle={toggle}
              />
            </ErrorBoundary>
          </Suspense>
        )}
      </div>

      <h2>Reading list</h2>
      <Books name="Reading list" books={saved}>
        {(book) => (
          <button onClick={() => toggle(book)}>Remove {book.title}</button>
        )}
      </Books>
    </>
  );
}
