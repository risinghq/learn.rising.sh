# Hints

1. Think of a "repeat until": the loop keeps going while the result is not the
   one you want.
2. First comes one coin outside the loop, so the bit has a value to check. The
   loop body flips the coin again.
3. The loop condition is a pair `(register, value)`, like the one in `if_test`.
