# Hints

1. The filtered list depends only on `items` and `query`, which the component
   already has during render.
2. A value you can compute from props and state does not belong in state. Remove
   `shown` from state and remove the effect.
3. `const shown = items.filter((item) => item.includes(query));` in the body of
   the component is the whole fix.
