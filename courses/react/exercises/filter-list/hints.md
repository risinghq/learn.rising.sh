# Hints

1. Keep only the typed text in state. Compute the visible entries from it on
   each render; they need no state of their own.
2. `<label>Filter <input value={query} onChange={(e) => setQuery(e.target.value)} /></label>`
   labels the input and keeps it in sync with the state.
3. Compare in lower case on both sides:
   `name.toLowerCase().includes(query.toLowerCase())`.
4. Use the entry's `id` as the key: `<li key={item.id}>`. An index shifts when
   the list is filtered.
