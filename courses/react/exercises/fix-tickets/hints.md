# Hints

1. `next` lives outside the component, so it keeps its value from one render to
   the next. Each render of `Ticket` adds one to it.
2. Resetting `next` in the parent does not help: `<StrictMode>` calls each
   `Ticket` twice, and both calls add one.
3. The parent knows each ticket's position. Map with the index,
   `names.map((name, i) => …)`, and pass `number={i + 1}` as a prop.
