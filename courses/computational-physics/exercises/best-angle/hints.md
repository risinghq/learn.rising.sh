# Hints

1. Try every whole angle from 1 to 89 and keep the best.
2. `max(range(1, 89 + 1), key=...)` returns the item with the largest key.
3. The key is the range of that angle: `landing_range(angle, c)`.
4. Return the angle, not the range.
