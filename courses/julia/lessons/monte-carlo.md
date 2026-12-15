# Monte Carlo with a seed and an error bar

A Monte Carlo estimate is an average of random draws. Two habits make it
science: the generator is an argument you control, and the answer comes with an
error bar.

## A generator you pass in

`Random` provides generators as values. `Xoshiro(seed)` is the default one in
Julia. The same seed gives the same numbers, so a result can be reproduced:

```julia
using Random, Statistics
rng = Xoshiro(2024)
println(rand(rng, 3))
println(rand(Xoshiro(2024), 3))
```

```text
[0.10884245939837256, 0.7189031628453905, 0.5826662196960152]
[0.10884245939837256, 0.7189031628453905, 0.5826662196960152]
```

A function that calls `rand()` without a generator uses a global one, and its
result cannot be reproduced or tested. Take `rng` as an argument and pass it to
every `rand`.

## Estimating π

Throw points into the unit square. The share inside the quarter circle is π/4.
Comparing with `<` gives a vector of `Bool`, and `sum` counts the `true`:

```julia
function estimate_pi(n, rng)
    x = rand(rng, n)
    y = rand(rng, n)
    return 4 * sum(x .^ 2 .+ y .^ 2 .< 1) / n
end
for n in (100, 10_000, 1_000_000)
    println(n, " ", estimate_pi(n, Xoshiro(1)))
end
```

```text
100 3.32
10000 3.1192
1000000 3.140072
```

The estimate wanders, and a hundred times more points does not give a hundred
times more digits. The next section says how much it gives.

## The error bar

The mean of `n` independent draws has standard deviation `σ / √n`, where `σ` is
the standard deviation of one draw. `std(values) / sqrt(n)` estimates it from
the draws themselves:

```julia
function estimate(f, n, rng)
    values = [f(rand(rng)) for _ in 1:n]
    return (mean(values), std(values) / sqrt(n))
end
for n in (100, 10_000, 1_000_000)
    m, e = estimate(x -> sin(π * x), n, Xoshiro(1))
    println(n, "  mean ", round(m; digits = 4), "  error bar ", round(e; sigdigits = 2))
end
println(round(2 / π; digits = 4))
```

```text
100  mean 0.6331  error bar 0.031
10000  mean 0.6349  error bar 0.0031
1000000  mean 0.6364  error bar 0.00031
0.6366
```

The exact integral of `sin(πx)` over (0, 1) is `2/π ≈ 0.6366`. Each hundredfold
increase in `n` cuts the error bar by ten, and the estimates stay within about
that distance of the true value. One more digit costs a hundred times the work.
That is why Monte Carlo suits high-dimensional integrals, where grids cost far
more, and why it is a poor choice for a smooth one-dimensional integral.

```exercise
estimate-pi
standard-error
```
