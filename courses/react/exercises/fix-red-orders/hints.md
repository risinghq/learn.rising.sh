# Hints

1. Read the failing test. The class it found is one side of the `?`, with
   nothing in front of it.
2. `+` runs before `?`. Which value does the `?` look at in the line that builds
   `base`?
3. Put the whole choice between parentheses: `"order " + (… ? … : …)`.
