# Hints

1. Compare signs with `(fa < 0) == (fx < 0)`. If they match, `x` replaces `a`;
   otherwise it replaces `b`. Keep `fa` up to date when `a` moves.
2. Update the bracket before you test the Newton step, so the step is checked
   against the bracket that holds the root now.
3. A slope of zero cannot be divided by. Treat it as a step that leaves the
   bracket.
4. If `f(x)` is exactly zero, return `x`.
