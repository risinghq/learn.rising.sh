# Shots for a precision

Write `shots_for_precision(values, precision)`: it takes the expectation values
you expect to measure and the precision you want, and returns the smallest
number of shots that gives every value a standard error of at most `precision`.

One value $chevron.l P chevron.r$ measured with $N$ shots has the error
$sqrt(1 - chevron.l P chevron.r^2) / sqrt(N)$. All values share the same shots,
so the value closest to 0 decides. Return at least 1. For example, with
`[0.0, 0.9]` and precision `0.1` it returns 100.
