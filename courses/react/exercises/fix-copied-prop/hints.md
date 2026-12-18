# Hints

1. `useState(x)` uses `x` only on the first render. Later renders keep the
   stored value and ignore the new `x`.
2. `Price` never changes the text itself. It only shows what its props say, so
   the text needs no state.
3. Compute the text during the render from `usd` and `currency`.
