# Fix the type of a sum

`sumsq` in `fix_sumsq.jl` returns the right numbers, but for a vector of floats
the compiler cannot tell what type it returns. Find the line that causes it and
fix it, so that `sumsq` returns a `Float64` for `Float64`s, a `Float32` for
`Float32`s and an `Int` for `Int`s, and `@inferred` agrees each time.
