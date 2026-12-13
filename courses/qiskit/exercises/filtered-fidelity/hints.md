# Hints

1. The denominator is the kept shots, not all of them.
2. Filter the rows with the mask before counting.
3. A GHZ shot is valid if `row.all()` or `(~row).all()`.
