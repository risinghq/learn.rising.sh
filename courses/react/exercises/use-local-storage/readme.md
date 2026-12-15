# A hook that remembers

Write the hook `useLocalStorage(key, initial)` in `use-local-storage.jsx`. It
works like `useState` and returns `[value, setValue]`, and it also keeps the
value in `localStorage` under `key` as JSON.

- On the first render the value is the saved one when `key` holds one, and
  `initial` otherwise.
- `setValue` takes a value or a function of the previous value, as the setter of
  `useState` does.
- After each change the new value is saved.
