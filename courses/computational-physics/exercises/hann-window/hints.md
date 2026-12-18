# Hints

1. `size = len(samples)`.
2. The weight at position `k` is `0.5 - 0.5 * cos(2 * pi * k / size)`.
3. Use `enumerate(samples)` to get the position and the value together.
4. A list comprehension builds a new list and leaves the input alone.
