# Estimate a slope

Write `central_difference(f, x, h)` in `central_difference.py`. It returns the
slope of `f` at `x`, estimated from the two points a distance `h` on each side:
`(f(x + h) - f(x - h)) / (2 * h)`.

The estimate is exact for a line and for a parabola, and its error falls with
$h^2$ for a smooth function.
