# Where to put the points

More points should mean a better curve. For equally spaced points this can fail
badly, even for a smooth function. The cure is to choose the points, not to use
fewer of them.

You need the previous lesson.

## A smooth function that breaks it

Runge took $f ( x ) = 1/(1 + 25 x^2)$ on $[ - 1 , 1 ]$. It is a gentle bump with
no corners. Interpolate it at $n$ equally spaced points and measure the largest
error on a fine grid:

```python
def lagrange(xs, ys, x):
    total = 0.0
    for i in range(len(xs)):
        term = ys[i]
        for j in range(len(xs)):
            if j != i:
                term *= (x - xs[j]) / (xs[i] - xs[j])
        total += term
    return total


def runge(x):
    return 1 / (1 + 25 * x**2)


def largest_error(xs):
    ys = [runge(x) for x in xs]
    grid = [-1 + k / 500 for k in range(1001)]
    return max(abs(lagrange(xs, ys, x) - runge(x)) for x in grid)


for n in (5, 11, 21, 41):
    xs = [-1 + 2 * i / (n - 1) for i in range(n)]
    print(n, f"{largest_error(xs):.1e}")
```

```text
5 4.4e-01
11 1.9e+00
21 6.0e+01
41 1.0e+05
```

The function stays between 0 and 1. With 41 points the curve swings out to
$10^5$. The swings sit near the ends of the interval, and they grow as we add
points.

## Why the ends

The error formula from the previous lesson has two factors. For this function
the $n$-th derivative grows about as fast as $n !$ times $5^n$, so the first
factor does not shrink. Whatever happens is decided by $omega$.

For equally spaced points, $| omega ( x ) |$ is small in the middle and large
near the ends. Compare it at three places for 11 points:

```python
from math import prod

n = 11
xs = [-1 + 2 * i / (n - 1) for i in range(n)]
for x in (0.05, 0.5, 0.95):
    print(x, f"{abs(prod(x - xi for xi in xs)):.1e}")
```

```text
0.05 6.7e-05
0.5 3.0e-04
0.95 8.4e-03
```

Near the end, $omega$ is 125 times larger than in the middle. A point near the
end has neighbours on one side only, so most of the distances in the product are
long. The gap grows with $n$, and the derivative turns it into the swings you
saw.

## Chebyshev points

To make $omega$ even, put more points near the ends. Take $n$ equally spaced
angles on a half circle and drop them onto the diameter:

$$
x_i = cos ((2 i + 1) pi)/(2 n) , quad i = 0 , ... , n - 1 .
$$

These are the Chebyshev points. They crowd toward $- 1$ and $1$ and spread out
in the middle. For them $omega ( x ) = 2^(1 - n) cos ( n theta )$ where $x = cos
theta$, so $| omega |$ never exceeds $2^(1 - n)$ and reaches it $n + 1$ times
across the interval:

```python
from math import cos, pi

n = 11
xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
for x in (0.05, 0.5, 0.95):
    print(x, f"{abs(prod(x - xi for xi in xs)):.1e}")
print(f"{2 ** (1 - n):.1e}")
```

```text
0.05 5.1e-04
0.5 4.9e-04
0.95 9.2e-04
9.8e-04
```

At 0.05 the product is eight times larger, and at 0.95 it is nine times smaller.
The largest value fell from $8.5 times 10^(- 3)$ to $9.8 times 10^(- 4)$. Now
run Runge's function again:

```python
for n in (5, 11, 21, 41):
    xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
    print(n, f"{largest_error(xs):.1e}")
```

```text
5 4.0e-01
11 1.1e-01
21 1.5e-02
41 2.9e-04
```

Each 20 more points divide the error by about 50. Equally spaced points
multiplied it by more than 1000. Move the slider and compare the two curves:

```figure
runge
```

**Think.** Could another choice of points make the largest $| omega |$ smaller
than $2^(1 - n)$?

<details data-kind="written" data-id="better-points">
<summary>Answer</summary>

No. Suppose some points gave a polynomial $q$ with leading term $x^n$ and $| q |
< 2^(1 - n)$ everywhere on $[ - 1 , 1 ]$. The Chebyshev $omega$ reaches $+
2^(1 - n)$ and $- 2^(1 - n)$ in turn at $n + 1$ places. At each of them $omega -
q$ has the sign of $omega$, so it changes sign $n$ times and has $n$ roots. But
both start with $x^n$, so $omega - q$ has degree below $n$. It must be zero, and
$q = omega$, which contradicts $| q | < 2^(1 - n)$.

- No, the Chebyshev points are optimal.
- A better $q$ would make $omega - q$ change sign $n$ times, so it has $n$
  roots.
- But $omega - q$ has degree below $n$, so it must be zero, which is a
  contradiction.

</details>

## Any interval

For $[ a , b ]$, stretch and shift the points:

$$
x_i = (a + b)/2 + (b - a)/2 cos ((2 i + 1) pi)/(2 n) .
$$

Every distance in $omega$ scales by $(b - a)/2$, so the largest $| omega |$
becomes $2^(1 - n) ((b - a)/2)^n$.

When you can choose where to measure, measure at Chebyshev points. When the data
comes equally spaced, fit low-degree pieces instead of one high-degree curve.

## Summary

- Equally spaced points can make the interpolant diverge, even for a smooth
  function. Runge's bump reaches an error of $10^5$ with 41 points.
- The cause is $omega$: equally spaced points leave it far larger near the ends.
- Chebyshev points $cos ((2 i + 1) pi)/(2 n)$ crowd toward the ends and hold $|
  omega |$ at $2^(1 - n)$, the smallest any choice of points can give.
- With them the error on Runge's function falls steadily as $n$ grows.

## Exercise

Write `chebyshev_points(n, a, b)`. It returns the $n$ Chebyshev points on $[ a ,
b ]$.

```exercise
chebyshev-points
```
