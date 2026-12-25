# Hints

1. A `<label>` finds its input by `htmlFor`, and `aria-describedby` finds a line
   by the same kind of name: an `id`. You need one for each of the two elements.
2. `useId` gives a string that no other component on the page has. Make the
   second id by adding something to the first.
3. Decide first which line to show, the error or the hint, in one variable. The
   line and `aria-describedby` both depend on it.
4. React leaves out an attribute whose value is `undefined`.
