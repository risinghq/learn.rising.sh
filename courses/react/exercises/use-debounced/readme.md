# Wait for the value to settle

A search box that sends a request on every keystroke sends four for "milk".
Write the hook `useDebounced(value, delay)` in `use-debounced.jsx`, so the box
can send one.

- On the first render it returns `value`.
- After that it returns a new `value` only once `value` has stayed the same for
  `delay` milliseconds. Until then it returns the last settled one.
- Values typed faster than `delay` never show. Only the last one does.
- A new `delay` applies to the value that is waiting now.
