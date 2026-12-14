# Differentiate with dual numbers

`dual_numbers.jl` defines `Dual`, a number that carries a value and a slope,
with `+`, `-` and the promotion rules that let a `Dual` meet a plain number. Add
three methods and one function:

- `*` for two `Dual`s, by the product rule.
- `sin` and `exp` for a `Dual`, by the chain rule.
- `derivative(f, x)`, which returns the derivative of `f` at `x`.

Then `derivative(x -> x * sin(x), 1.0)` returns $\sin 1 + \cos 1$ with no step
size and no formula for the derivative.
