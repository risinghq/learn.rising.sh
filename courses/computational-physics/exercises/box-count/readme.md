# Count the boxes

In `box_count.py`, write `box_count(points, size)`. The file already imports
`math`.

`points` is a list of `(x, y)` pairs. Cover the plane with square boxes of side
`size`. The box in column `i` and row `j` holds the points with
`i <= x / size < i + 1` and `j <= y / size < j + 1`. Return the number of boxes
that hold at least one point.

Coordinates can be negative.
