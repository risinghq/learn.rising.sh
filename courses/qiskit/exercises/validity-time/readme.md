# Validity time of the curve

Write `validity_time(times, reference, measured, tol)`: `times`, `reference` and
`measured` are lists of the same length, and `tol` is the tolerance. Return the
first time at which the absolute difference between `measured` and `reference`
is greater than `tol`, or `None` if it never happens. Careful: the comparison is
strict, and the measure can sit above or below the reference.
