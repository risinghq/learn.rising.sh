# Validate the if limits

Write `is_valid(qc)`. It returns `True` for a plain `if` or an `if` with an
`else`. It returns `False` for loops, `switch`, nested `if`s, a `measure` or
`reset` inside an `if`, or a condition register wider than 32 bits.
