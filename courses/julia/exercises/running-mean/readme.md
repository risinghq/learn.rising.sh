# A running mean in place

In `running_mean.jl`, write `running_mean!(out, xs)`. It writes into `out` the
mean of the first `i` entries of `xs` for every `i`, and returns `out`.

The `!` says the function changes its first argument. Fill `out` itself, leave
`xs` as it was, and allocate nothing: a second call on the same arrays must
report 0 bytes.
