# Hints

1. Start positions are `0, hop, 2 * hop, ...`. Use `range(0, stop, hop)`.
2. The last whole piece starts at `len(samples) - size` or earlier. That start
   is included.
3. `samples[start : start + size]` copies one piece.
4. A record shorter than `size` gives an empty list.
