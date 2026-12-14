# Hints

1. `@code_warntype sumsq([0.5, 1.5])` marks the variable whose type changes.
2. `total` starts as an `Int` and becomes a `Float64` after the first step.
3. `zero(eltype(xs))` is a zero of the element type, whatever it is.
