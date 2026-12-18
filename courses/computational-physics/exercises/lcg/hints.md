# Hints

1. Keep `x` as a Python integer. Convert to a float only when you store `x / m`.
2. Update first, then store. The seed is the state before the first number.
3. Use `%` on integers. Do not use a float state: it loses digits once `a * x`
   passes 2**53.
