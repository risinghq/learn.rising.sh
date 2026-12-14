# Hints

1. The `+` method shows the shape: `Base.:*(a::Dual, b::Dual) = Dual(...)`.
2. The product's slope is `a.slope * b.value + a.value * b.slope`.
3. `sin` of a `Dual` has the value `sin(a.value)` and the slope
   `cos(a.value) * a.slope`. `exp` follows the same pattern.
4. Seed `x` with slope 1, call `f`, and read the slope of the result.
