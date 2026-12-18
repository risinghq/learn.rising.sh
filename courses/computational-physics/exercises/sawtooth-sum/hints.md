# Hints

1. Start a running total at 0.0.
2. Loop `n` from 1 to `terms`, including `terms`. Use `range(1, terms + 1)`.
3. The sign is `(-1) ** (n + 1)`. It is plus for odd `n` and minus for even `n`.
4. Add `2 * sign / n * sin(n * t)`, and return `round(total, 4)`.
