# Bifurcation and Lyapunov exponents

You need the logistic map from the last lesson. Here we draw the whole story in
one picture, measure where the cycles split, and put a number on chaos.

## One picture

For each $mu$ we drop the first steps and plot the values that remain. The
result is the bifurcation diagram. One line stays at the fixed point until $mu =
3$. There it splits in two. Each branch splits again, and again, faster each
time, until the picture fills with a band. Inside the band, a clear window opens
near $mu = 3.83$.

```figure
bifurcation
```

Slide $mu$ across the plot and read the right plot. The Lyapunov exponent
$lambda$ is below zero on the branches and above zero in the band. We define it
below.

## Where the cycles split

A cycle of period $p$ turns into one of period $2p$ at a value of $mu$ we can
find by bisection. If the cycle length at the middle is at most $p$, the split
lies above it. Otherwise it lies below.

```python playground
def step(mu, x):
    return mu * x * (1 - x)


def period(mu, limit=64):
    x = 0.2
    for _ in range(20000):
        x = step(mu, x)
    start = x
    for p in range(1, limit + 1):
        x = step(mu, x)
        if abs(x - start) < 1e-4:
            return p
    return 0


def threshold(p, lo, hi):
    for _ in range(30):
        mid = (lo + hi) / 2
        if period(mid) <= p:
            lo = mid
        else:
            hi = mid
    return lo


edges = [
    threshold(1, 2.8, 3.1),
    threshold(2, 3.3, 3.5),
    threshold(4, 3.5, 3.55),
    threshold(8, 3.55, 3.57),
]
print(" ".join(f"{e:.4f}" for e in edges))
print(
    f"{(edges[1] - edges[0]) / (edges[2] - edges[1]):.2f}",
    f"{(edges[2] - edges[1]) / (edges[3] - edges[2]):.2f}",
)
```

```text
2.9998 3.4494 3.5441 3.5644
4.75 4.65
```

The splits fall at 3, 3.449, 3.544 and 3.5644. These match the values in Landau,
Páez and Bordeianu. The gaps shrink. The ratio of one gap to the next is 4.75,
then 4.65. It heads to 4.669, the Feigenbaum number $delta$. The same ratio
shows up in other maps with one smooth hump, such as $mu sin(pi x)$. So it
belongs to the shape of the hump, not to this formula.

The splits pile up at $mu_infinity approx 3.56995$. Past it the orbit never
repeats, apart from the windows.

**Calculate.** Predict the next split from the last two gaps and $delta =
4.669$.

<details data-kind="number" data-answer="3.5687" data-abs=".0003">
<summary>Answer</summary>

The last gap is $3.5644 - 3.5441 = 0.0203$. The next gap is about $0.0203 /
4.669 = 0.0043$, so the split falls near $3.5687$. The book gives 3.5688.

</details>

## Measuring chaos

In a chaotic orbit two nearby starts part ways. After one step a gap $d$ becomes
$|f'(x)| d$, where $f'(x) = mu (1 - 2 x)$. After many steps the gap grows by the
product of these factors. We average the logarithm of the factor:

$$ lambda = 1/N sum_(n=1)^N ln |mu (1 - 2 x_n)| $$

A gap then grows or shrinks like $e^(lambda n)$. A positive $lambda$ is chaos. A
negative $lambda$ means nearby starts come together, so the orbit settles on a
cycle.

```python playground
from math import log


def step(mu, x):
    return mu * x * (1 - x)


def lyapunov(mu):
    x = 0.2
    for _ in range(500):
        x = step(mu, x)
    total = 0.0
    for _ in range(20000):
        x = step(mu, x)
        total += log(abs(mu * (1 - 2 * x)))
    return total / 20000


for mu in (2.8, 3.2, 3.5, 3.7, 3.84, 3.9, 4.0):
    print(f"{mu:.2f} {lyapunov(mu):+.3f}")
```

```text
2.80 -0.223
3.20 -0.916
3.50 -0.873
3.70 +0.353
3.84 -0.044
3.90 +0.497
4.00 +0.693
```

The sign tells the story. The values at 2.8, 3.2 and 3.5 are negative, so those
orbits are cycles. At 3.7 and 3.9 the value is positive, so those are chaotic.
At 3.84 it is negative again, which is the period-3 window. At $mu = 4$ the
exponent is $ln 2 = 0.693$.

A value of $lambda = 0.35$ means a gap grows by $e^0.35 approx 1.4$ per step. A
gap of $10^(-10)$ reaches size 1 after about $23 / 0.35 approx 66$ steps. After
that the start tells you nothing about $x$. This is why a forecast fails past a
limit however good the computer is.

**Think.** In the figure, $lambda$ dives toward $-infinity$ near $mu = 2$ and
again near $mu = 3.236$. What is special about the orbit there?

<details data-kind="written" data-id="superstable">
<summary>Answer</summary>

The factor $mu (1 - 2 x)$ is zero at $x = 1/2$, the top of the hump. At $mu = 2$
the fixed point sits exactly there, and at $mu = 1 + sqrt(5) approx 3.236$ one
point of the 2-cycle does. One zero in the product wipes out the gap, and its
logarithm is $-infinity$. The orbit settles faster there than anywhere else.

- The orbit passes through $x = 1/2$.
- The slope of the map is zero there, so the logarithm goes to $-infinity$.
- Nearby starts come together fastest at those values.

</details>

## Practice

```exercise
lyapunov
period-doubling
```

## Summary

- The bifurcation diagram plots the long-run values of $x$ against $mu$.
- Cycles double in length at 3, 3.449, 3.544, 3.5644, and the gaps shrink by
  about 4.669.
- The Lyapunov exponent $lambda = 1/N sum ln |f'(x_n)|$ measures how fast nearby
  starts part. Positive means chaos.
- A positive $lambda$ sets a forecast horizon of about $ln(1 / epsilon) /
  lambda$ steps.

## To go further

Landau, Páez and Bordeianu draw the same diagram, then use the splitting values
to estimate the Feigenbaum constants. Trying another one-hump map, such as $mu
sin(pi x)$, shows the ratio does not change.
