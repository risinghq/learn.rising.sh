# Hints

1. The hook is `useState` plus one effect. `useState` holds the value, and the
   effect writes it.
2. Pass `useState` a function, so the read of `localStorage` happens once and
   not on every render: `useState(() => { ... })`.
3. `localStorage.getItem(key)` is `null` when nothing is saved. Convert with
   `JSON.parse` on the way in and `JSON.stringify` on the way out.
4. `useEffect(() => { ... }, [key, value])` saves after the value changes.
