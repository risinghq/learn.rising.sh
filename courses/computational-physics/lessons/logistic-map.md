# The logistic map

A population grows when it is small and starves when it is large. The simplest
rule with both is a single line of algebra. It has no differential equation, and
it still goes from calm to chaos as one number grows. This lesson iterates the
rule and watches what it settles to.

You need only loops from the earlier lessons.

## The rule

Let $x$ be the population as a fraction of the most the land can hold, so $0 <=
x <= 1$. One generation later it is

$$
x_(n+1) = mu thin x_n (1 - x_n)
$$

The factor $mu x_n$ is growth. The factor $1 - x_n$ is the room left. The number
$mu$ is the growth rate. For $0 < mu <= 4$, a value of $x$ in the unit interval
stays there.

Start at $x = 0.2$, run 1000 steps to let the start fade, then print the next
four values for four growth rates.

```python playground
def step(mu, x):
    return mu * x * (1 - x)


def tail(mu, x=0.2, skip=1000, n=4):
    for _ in range(skip):
        x = step(mu, x)
    out = []
    for _ in range(n):
        x = step(mu, x)
        out.append(x)
    return out


print("mu    long-run values")
for mu in (2.8, 3.2, 3.5, 3.9):
    print(f"{mu:3.1f}  " + " ".join(f"{v:.4f}" for v in tail(mu)))
```

```text
mu    long-run values
2.8  0.6429 0.6429 0.6429 0.6429
3.2  0.5130 0.7995 0.5130 0.7995
3.5  0.5009 0.8750 0.3828 0.8269
3.9  0.1406 0.4713 0.9718 0.1069
```

The four rows are four kinds of ending. At 2.8 the value stops moving. At 3.2 it
flips between two values. At 3.5 it cycles through four. At 3.9 it never
repeats. The same line of code gives all four.

## A resting value

A value that does not change is a fixed point, $x_f = mu x_f (1 - x_f)$. It has
two solutions:

$$
x_f = 0 quad "and" quad x_f = 1 - 1 / mu
$$

At $mu = 2.8$ the second is $1 - 1 / 2.8 = 0.6429$, the value in the table.

A fixed point is stable when a small error shrinks on the next step. Near $x_f$
the map multiplies an error by its slope, $f'(x_f) = mu (1 - 2 x_f)$. At $x_f =
1 - 1/mu$ the slope is $2 - mu$. The error shrinks when $|2 - mu| < 1$, which
means

$$
1 < mu < 3
$$

At $mu = 3$ the slope is $-1$. The error flips sign at each step and no longer
shrinks. The rest value has lost its stability, and the orbit must go somewhere
else.

**Calculate.** At $mu = 2.8$ an error shrinks a thousand times in 31 steps. How
many does it take at $mu = 2.99$?

<details data-kind="number" data-answer="687" data-rel=".02">
<summary>Answer</summary>

The slope is $-0.99$, so you need $0.99^n = 10^(-3)$, which gives $n = ln(1000)
/ -ln(0.99) approx 687$. Close to the point where the behaviour changes,
everything settles slowly. If you skip too few steps there, a slow approach
looks like a cycle that does not exist.

</details>

## Cycles

Above 3 the orbit alternates between two values $a$ and $b$, with $f(a) = b$ and
$f(b) = a$. This is a cycle of period 2. At 3.449 it loses stability in the same
way and a cycle of period 4 appears. The table above shows both: two values at
3.2 and four at 3.5.

The code below finds the long-run values and counts them. It treats two numbers
as equal when they differ by less than a millionth.

```python
def attractor(mu, x=0.2, skip=2000, n=64):
    for _ in range(skip):
        x = step(mu, x)
    seen = []
    for _ in range(n):
        x = step(mu, x)
        if not any(abs(x - s) < 1e-6 for s in seen):
            seen.append(x)
    return sorted(seen)


print("mu    count")
for mu in (2.8, 3.2, 3.5, 3.55, 3.83, 3.9):
    print(f"{mu:4.2f}  {len(attractor(mu)):5d}")
```

```text
mu    count
2.80      1
3.20      2
3.50      4
3.55      8
3.83      3
3.90     64
```

Count 64 means no repeat in 64 steps, which is the chaotic case. The row at 3.83
is a surprise: a cycle of period 3 sits among the chaotic values. The next
lesson comes back to it.

## Move it

The slider sets $mu$. In the left plot, the curve is the map and the dashed line
marks $x_(n+1) = x_n$. The path starts at 0.2 and goes up to the curve, across
to the line, and up again. This path is the cobweb. A fixed point is where the
curve meets the line. The right plot shows $x$ against the step.

```figure
logistic
```

Slide from 2.5 to 3. The cobweb spirals in and the right plot flattens. Past 3
the spiral does not close, and it winds onto a square, then a larger loop. At
3.9 it fills a band and the right plot looks like noise.

**Calculate.** What is the fixed point at $mu = 2.5$?

<details data-kind="number" data-answer="0.6">
<summary>Answer</summary>

$1 - 1 / 2.5 = 0.6$. The slope there is $2 - 2.5 = -0.5$, so errors halve and
flip sign on each step. The cobweb spirals in.

</details>

## Practice

```exercise
attractor
cycle-length
```

## Summary

- The logistic map $x_(n+1) = mu x_n (1 - x_n)$ is one line and has a rich
  ending.
- A fixed point $x_f = 1 - 1/mu$ is stable for $1 < mu < 3$, where the slope
  $2 - mu$ has size below 1.
- Past 3 the orbit settles on cycles of period 2, then 4, then 8, and later it
  never repeats.
- Drop the first steps before you look at the long-run behaviour.

## To go further

Landau, Páez and Bordeianu open their chapter on the logistic map with a
population model and the same iteration, and then ask for the long-run values at
$mu$ from 1 to 4.
