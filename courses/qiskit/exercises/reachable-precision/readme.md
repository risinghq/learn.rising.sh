# Reachable precision

Write `reachable_precision(t_max, va, a, alpha, b)`. Solve for the finest
precision that fits in `t_max` seconds at volume `va`. Raise `ValueError` if
`t_max <= b`.
