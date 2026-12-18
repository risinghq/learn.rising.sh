# Hints

1. Pair each spin with the next one, and the last with the first.
2. `spins[(i + 1) % len(spins)]` wraps around.
3. Count each bond once, then multiply the sum by `-J`.
