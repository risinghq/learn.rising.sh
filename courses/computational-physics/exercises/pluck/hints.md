# Hints

1. Build the triangle with `min(i, points - 1 - i) / mid`, where
   `mid = points // 2`.
2. Build `first` from `start` with the half-step rule. Keep the ends at 0.
3. Handle `steps == 0` before the loop.
4. Hold `prev, cur = start, first`. Then call `wave_step` `steps - 1` times,
   shifting the pair each time.
