# Monte Carlo with a seed and an error bar

A Monte Carlo estimate is an average of random draws. Two habits make it
science: the generator is an argument you control, and the answer comes with an
error bar.

## A generator you pass in

`Random` provides generators as values. `Xoshiro(seed)` is the default one in
Julia. On one version of Julia, the same seed gives the same numbers, so a
result can be reproduced:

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

A function that calls `rand()` without a generator uses a global one. You can
seed that one too, but any other code that draws from it changes your numbers.
Take `rng` as an argument and pass it to every `rand`.

A new version of Julia may change the numbers a seed gives. Write the version
down next to the seed, and let a test check the estimate against its error bar,
not against exact digits.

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

The estimate wanders toward π. The next section says how fast.

## The error bar

Guess first. You draw a hundred times more points. How much smaller does the
error get?

1. Ten times.
2. A hundred times.
3. Ten thousand times.

<details data-answer="1">
<summary>Result</summary>

Ten times. The error falls with the square root of the number of points, and the
square root of 100 is 10.

</details>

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

The figure throws the darts for π. Slide `n` and the running estimate stays
inside the shaded band of two error bars most of the time. Switch the seed and
the path changes, but the band does not: it depends only on `n`.

```figure
darts
```

## Where Monte Carlo wins

A grid with `k` points per axis needs `k^d` points in `d` dimensions. A million
points buys a thousand per axis in the plane, a hundred in 3-d, and ten in 6-d.
This counts the grid cells whose centre lies inside the unit ball:

```julia
function grid_volume(d, k)
    centers = range(-1 + 1 / k, 1 - 1 / k; length = k)
    points = Iterators.product(ntuple(_ -> centers, d)...)
    return count(p -> sum(abs2, p) < 1, points) * (2 / k)^d
end
for (d, k, exact) in ((2, 1000, π), (3, 100, 4π / 3), (6, 10, π^3 / 6))
    println(d, "  ", k^d, " points  grid ", round(grid_volume(d, k); digits = 4), "  exact ", round(exact; digits = 4))
end
```

```text
2  1000000 points  grid 3.1418  exact 3.1416
3  1000000 points  grid 4.1919  exact 4.1888
6  1000000 points  grid 4.8906  exact 5.1677
```

The grid's error comes from the cells cut by the surface, and it shrinks like
the cell width `2/k`. With the point count fixed, the cell width grows with the
dimension. A million random points in the cube `[-1, 1]^d` give these estimates,
with the error bar from the last section:

| d   | exact  | grid, 10⁶ points | Monte Carlo, 10⁶ points |
| --- | ------ | ---------------- | ----------------------- |
| 2   | 3.1416 | 3.1418           | 3.1405 ± 0.0016         |
| 3   | 4.1888 | 4.1919           | 4.1857 ± 0.0040         |
| 6   | 5.1677 | 4.8906           | 5.1951 ± 0.017          |

In the plane the grid is five times closer. In 6-d it misses by 5 % and Monte
Carlo by 0.5 %. The Monte Carlo error bar depends on `n` and the spread of one
draw, not on `d`, so past three or four dimensions it beats this grid. The ball
has a sharp edge, which is hard on a grid. For a smooth function a better grid
rule holds out for a few more dimensions, and then loses in the same way.

## When the error bar lies

The error bar assumes one draw has a finite standard deviation. The integral of
`1/√x` over (0, 1) is 2, but the integral of its square, `1/x`, is infinite. The
draws have no standard deviation, and `std` still returns a number. Run each
estimate a thousand times, count how often the truth lies outside two error
bars, and compare with `sin(πx)`:

```julia
function misses(f, truth, n)
    runs = [estimate(f, n, Xoshiro(seed)) for seed in 1:1000]
    outside = count(((m, e),) -> abs(m - truth) > 2e, runs)
    bars = extrema(e for (m, e) in runs)
    return outside, round.(bars; sigdigits = 2)
end
for n in (100, 10_000)
    println(n, "  sin ", misses(x -> sin(π * x), 2 / π, n), "  1/√x ", misses(x -> 1 / sqrt(x), 2.0, n))
end
```

```text
100  sin (63, (0.025, 0.035))  1/√x (157, (0.061, 3.7))
10000  sin (35, (0.003, 0.0031))  1/√x (70, (0.018, 0.67))
```

For `sin(πx)` the truth falls outside two bars about 5 % of the time, as it
should, and every run reports nearly the same bar. For `1/√x` it falls outside
16 % of the time at `n = 100`, and the reported bar varies 60-fold between runs.
Six runs in ten come out low with a small bar, because they never draw an `x`
close enough to 0 to see the spike. The rare run that does comes out high with a
huge bar. More draws help only slowly: at `n = 10,000` the truth still falls
outside 7 % of the time, and the bar still varies 37-fold.

The cure is to remove the singularity before sampling. Substitute `x = u²`, so
`dx = 2u du` and the integrand becomes `(1/u) · 2u = 2`. Every draw is exactly
2, and the variance is zero. Check that `f(x)^2` has a finite integral before
quoting an error bar.

```exercise
estimate-pi
standard-error
ball-volume
```
