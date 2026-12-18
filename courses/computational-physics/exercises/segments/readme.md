# Segments

In `segments.py`, write `segments(samples, size, hop)`.

Split a record into overlapping pieces, as Welch's method needs. Return a list
of lists. Piece `i` starts at `i * hop` and holds `size` samples. Keep only
whole pieces: stop before a piece would run past the end of the record.

With `hop` equal to `size` the pieces do not overlap. With `hop` equal to
`size // 2` each sample appears in two pieces.

`segments(list(range(10)), 4, 2)` gives `[[0, 1, 2, 3], [2, 3, 4, 5], [4, 5, 6, 7], [6, 7, 8, 9]]`.
