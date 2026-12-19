# Monte Carlo: integrating with dice

A quadrature rule places its points on purpose. A Monte Carlo rule scatters them
at random and lets the average do the work. For a one-dimensional integral that
is a poor trade. The reason to learn it is that the error does not care how many
dimensions the integral has. The partition function of a magnet is an integral
over thousands of dimensions. Nothing else can do it.

You need the random walk lesson, for the idea of a seeded random generator.

## Stone throwing

Draw a square of side 1 with a quarter circle of radius 1 inside it. Throw
stones that land uniformly in the square. The fraction that land inside the
circle is the ratio of the areas, $pi / 4$. Count them and multiply by 4.

```python playground
import math
import random

rng = random.Random(1)
for n in [100, 10_000, 1_000_000]:
    inside = 0
    for _ in range(n):
        x = rng.random()
        y = rng.random()
        if x * x + y * y < 1:
            inside += 1
    estimate = 4 * inside / n
    print(f"N = {n:>9}: pi is about {estimate:.4f}, off by {abs(estimate - math.pi):.4f}")
```

```text
N =       100: pi is about 3.2000, off by 0.0584
N =     10000: pi is about 3.1396, off by 0.0020
N =   1000000: pi is about 3.1412, off by 0.0004
```

Each hundredfold increase in $N$ buys about one more correct digit. The
generator is seeded, so the numbers repeat on every run. Change the seed and
they change, but the pattern stays.

## Mean value integration

Stone throwing is a special case of a simpler idea. The integral of $f$ over
$[a, b]$ is the interval's width times the mean value of $f$:

$$
integral_a^b f(x) dif x = (b - a) chevron.l f chevron.r
$$

Estimate the mean from random points. If $u$ is uniform in $[0, 1)$, then $x =
a + (b - a) u$ is uniform in $[a, b)$. Average $f$ there:

$$
I approx (b - a) / N sum_(i=1)^N f(x_i)
$$

Write it so that the random numbers come in as an argument. A function that
draws its own numbers cannot be tested, because its answer changes each time.

```exercise
mc-integrate
```

## The error falls as one over root N

The estimate is itself a random number. Run the experiment twice and you get two
answers. How far apart are they? The spread of one value of $f$ is its standard
deviation $s$. The mean of $N$ independent values has a spread $s / sqrt(N)$:

$$
sigma_I = (b - a) s / sqrt(N)
$$

You measure $s$ from the same samples, using $N - 1$ in the denominator because
the mean was also taken from them. The program can then report its own error
bar.

```python playground
import math
import random


def integral_with_error(f, a, b, uniforms):
    values = [f(a + (b - a) * u) for u in uniforms]
    n = len(values)
    mean = sum(values) / n
    var = sum((v - mean) ** 2 for v in values) / (n - 1)
    return (b - a) * mean, (b - a) * math.sqrt(var / n)


rng = random.Random(2)
for n in [100, 10_000, 1_000_000]:
    us = [rng.random() for _ in range(n)]
    value, err = integral_with_error(math.sin, 0, math.pi, us)
    print(f"N = {n:>9}: {value:.4f} +- {err:.4f}   (exact 2, off by {abs(value - 2):.4f})")
```

```text
N =       100: 1.9874 +- 0.0981   (exact 2, off by 0.0126)
N =     10000: 2.0048 +- 0.0097   (exact 2, off by 0.0048)
N =   1000000: 2.0009 +- 0.0010   (exact 2, off by 0.0009)
```

Every error bar here covers the true value of 2. The rate is slow: a hundred
times more points give ten times less error. Simpson's rule on this integral
reaches machine precision with a few hundred points. It does so only in one
dimension. A grid with 10 points per axis in 10 dimensions has $10^10$ points.
Monte Carlo has the same $1 / sqrt(N)$ in 10 dimensions as in 1.

```figure
mc-error
```

```exercise
mc-error
```

**Calculate.** A run of $N = 10 000$ gives an error bar of 0.01. How many points
give an error bar of 0.001?

<details data-kind="number" data-answer="1000000" data-rel=".01">
<summary>Answer</summary>

The error scales as $1 / sqrt(N)$. A factor of 10 less error needs a factor of
100 more points, so $N = 1 000 000$.

</details>

## Importance sampling

Plain sampling wastes points where $f$ is small and is shaky where $f$ is large.
Take $f(x) = e^(-x) / sqrt(x)$ on $[0, 1]$. It blows up at 0. A few points land
near zero, and each of them throws the mean far off.

The cure is to draw points from a density $p(x)$ that looks like $f$, and to
correct for it by dividing:

$$
I = integral f(x) dif x = integral f(x) / p(x) p(x) dif x approx 1 / N sum_(i=1)^N f(x_i) / p(x_i)
$$

where the $x_i$ follow $p$. Here $p(x) = 1 / (2 sqrt(x))$ has the same
singularity. Its cumulative distribution is $sqrt(x)$, so the inverse is $x =
u^2$. The ratio $f / p = 2 e^(-x)$ is smooth and almost constant.

```python playground
import math
import random
import statistics


def importance(f, p, inverse_cdf, uniforms):
    total = 0.0
    for u in uniforms:
        x = inverse_cdf(u)
        total += f(x) / p(x)
    return total / len(uniforms)


def f(x):
    return math.exp(-x) / math.sqrt(x)


def p(x):
    return 0.5 / math.sqrt(x)


def inverse_cdf(u):
    return u * u


def flat(f, uniforms):
    return sum(f(max(u, 1e-12)) for u in uniforms) / len(uniforms)


rng = random.Random(3)
flat_runs = []
weighted_runs = []
for _ in range(300):
    us = [rng.random() for _ in range(100)]
    flat_runs.append(flat(f, us))
    weighted_runs.append(importance(f, p, inverse_cdf, us))

print("exact", round(math.sqrt(math.pi) * math.erf(1), 4))
print(
    "flat:      mean",
    round(statistics.mean(flat_runs), 3),
    "spread",
    round(statistics.stdev(flat_runs), 3),
)
print(
    "weighted:  mean",
    round(statistics.mean(weighted_runs), 3),
    "spread",
    round(statistics.stdev(weighted_runs), 3),
)
```

```text
exact 1.4936
flat:      mean 1.483 spread 0.254
weighted:  mean 1.493 spread 0.038
```

Both estimators are right on average. The weighted one scatters seven times
less, which is worth about fifty times more points. The price is that you must
know how to draw from $p$.

```exercise
importance-sample
```

## To think about

- The stone-throwing estimate of $pi$ has an error of about $1 / sqrt(N)$. Why
  is it a poor way to compute $pi$ and a fine way to compute a 10-dimensional
  volume?
- An error bar of $s / sqrt(N)$ assumes the samples are independent. What
  happens to it when each point is a small step from the last one?
- If $p$ is chosen badly, so that $f / p$ is large where $p$ is tiny, the
  estimate gets worse. What does the sum look like then?

## Summary

- A Monte Carlo integral is $(b - a)$ times the mean of $f$ at random points.
- Its error is $(b - a) s / sqrt(N)$, in any number of dimensions.
- The program estimates its own error bar from the samples, with $N - 1$.
- Importance sampling draws from a density $p$ shaped like $f$ and averages $f /
  p$. It cuts the variance when $f / p$ is nearly flat.
- Pass the random numbers in as arguments and the code can be tested.

## To go further

Landau, Páez and Bordeianu, chapter 5, sections 5.14 to 5.22, cover stone
throwing, mean value integration, 10-dimensional integrals, variance reduction,
importance sampling and von Neumann rejection.
