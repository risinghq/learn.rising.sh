# Hints

1. Keep the two texts and the error in state. Moving the focus is not state: it
   is a call to an element, so each field needs a ref.
2. Do everything in the form's `onSubmit`, and start it with the call that stops
   the reload. Check the name, then the seats, and `return` after an error.
3. `Number("two")` is `NaN`, and every comparison with `NaN` is false. So
   `!(Number(seats) >= ___)` catches it together with zero.
4. After `onAdd`, clear the three pieces of state and call `.focus()` on the
   `current` of the first field's ref.
