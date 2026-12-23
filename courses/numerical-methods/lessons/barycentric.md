# A thousand points, fast and safe

The Lagrange sum costs about $n^2$ operations for each $x$. To plot 1000 points
at 1000 places, that is a billion operations. The same polynomial can be
evaluated in about $n$ operations per $x$, once some work is done in advance.

You need the previous lesson.

## Pull out what does not depend on x

Write the product for point $i$ with every factor $x - x_j$ on top. Only one
factor is missing from the top, the one with $j = i$. Multiply it in and divide
it out:

$$
product_(j != i) (x - x_j)/(x_i - x_j) = omega ( x ) w_i/(x - x_i) ,
$$

where

$$
w_i = 1/(product_(j != i) ( x_i - x_j )) .
$$

The weights $w_i$ depend only on the points. Compute them once, in $n^2$
operations, and reuse them for every $x$. The polynomial becomes

$$
p ( x ) = omega ( x ) sum_i (w_i y_i)/(x - x_i) .
$$

We can remove $omega$ too. The constant 1 is a polynomial, so it is its own
interpolant. Set every $y_i = 1$ and the same formula gives $1 = omega ( x )
sum_i w_i / (x - x_i)$. Divide $p ( x )$ by that 1:

$$
p ( x ) = (sum_i (w_i y_i)/(x - x_i))/(sum_i w_i/(x - x_i)) .
$$

This is the barycentric formula. Each $x$ costs two sums of $n$ terms. At a
point $x = x_i$ the formula divides by zero, so return $y_i$ there:

```python
from math import prod


def denominator(xs, i):
    return prod(xs[i] - xj for j, xj in enumerate(xs) if j != i)


def weights(xs):
    return [1 / denominator(xs, i) for i in range(len(xs))]


def evaluate(xs, ys, w, x):
    top = bottom = 0.0
    for xi, yi, wi in zip(xs, ys, w):
        if x == xi:
            return yi
        t = wi / (x - xi)
        top += t * yi
        bottom += t
    return top / bottom


xs = [0, 1, 2]
w = weights(xs)
print(w)
print(evaluate(xs, [1, 3, 7], w, 1.5), evaluate(xs, [1, 3, 7], w, 2))
```

```text
[0.5, -1.0, 0.5]
4.75 7
```

The points lie on $x^2 + x + 1$, which is 4.75 at 1.5. For 1000 points at 1000
places, the work falls from about $10^9$ operations to about $3 times 10^6$.

## The products underflow

Try the weights for many Chebyshev points. Each product multiplies $n - 1$
distances, and their geometric mean is close to $1 / 2$, so it shrinks fast:

```python
from math import cos, pi

for n in (10, 100, 1000):
    xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
    smallest = min(abs(denominator(xs, i)) for i in range(n))
    print(n, f"{smallest:.1e}")
```

```text
10 2.0e-02
100 1.6e-28
1000 0.0e+00
```

At 1000 points the product falls below the smallest number a float can hold and
becomes 0. Then `1 / 0.0` raises `ZeroDivisionError`.

The barycentric formula has a way out. Multiply every weight by the same number
and it cancels between the top and the bottom. Only the ratios between the
weights matter. For Chebyshev points the ratios have a closed form:

$$
w_i = ( - 1 )^i sin ((2 i + 1) pi)/(2 n) .
$$

These lie between $- 1$ and $1$ for every $n$. Check that they are proportional
to the products for 5 points:

```python
from math import sin

n = 5
xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
products = weights(xs)
closed = [(-1) ** i * sin((2 * i + 1) * pi / (2 * n)) for i in range(n)]
print([round(p / c, 6) for p, c in zip(products, closed)])
```

```text
[3.2, 3.2, 3.2, 3.2, 3.2]
```

Every ratio is the same, $2^(n - 1) / n = 16 / 5$.

## A thousand points

Now interpolate Runge's function at 1000 Chebyshev points and measure the error
on the same grid of 1001 places as before:

```python
def runge(x):
    return 1 / (1 + 25 * x**2)


n = 1000
xs = [cos((2 * i + 1) * pi / (2 * n)) for i in range(n)]
ys = [runge(x) for x in xs]
w = [(-1) ** i * sin((2 * i + 1) * pi / (2 * n)) for i in range(n)]
grid = [-1 + k / 500 for k in range(1001)]
print(f"{max(abs(evaluate(xs, ys, w, x) - runge(x)) for x in grid):.1e}")
```

```text
4.7e-15
```

A polynomial of degree 999 matches the function to within a few rounding errors.
With equally spaced points, 41 were enough to reach an error of $10^5$.

**Think.** Near a point $x_i$, $x - x_i$ is tiny and both sums become huge. Does
the rounding in $x - x_i$ spoil the answer?

<details data-kind="written" data-id="near-node">
<summary>Answer</summary>

No. The term $w_i / (x - x_i)$ dominates both sums, and it carries the same
rounding error in each. The error cancels in the ratio, which tends to $y_i$.
With the 1000 points above, $x = x_(500) + 10^(- 12)$ still gives an error below
$10^(- 15)$. Higham proved that the formula is this accurate for any points
where interpolation itself is well behaved, such as Chebyshev points:
[The numerical stability of barycentric Lagrange interpolation](https://doi.org/10.1093/imanum/24.4.547)
(2004).

- No, the rounding does not spoil the answer.
- The term $w_i / (x - x_i)$ dominates both sums and carries the same rounding
  error in each.
- The error cancels in the ratio, which tends to $y_i$.

</details>

## Summary

- The weights $w_i = 1/(product_(j != i) ( x_i - x_j ))$ depend only on the
  points. Compute them once in $n^2$ operations.
- The barycentric formula then evaluates the interpolant in about $n$ operations
  per $x$. At a point $x_i$ it returns $y_i$.
- A common factor in the weights cancels, so only their ratios matter. For
  Chebyshev points they are $( - 1 )^i sin ((2 i + 1) pi)/(2 n)$, which never
  underflow.
- With them, 1000 Chebyshev points reproduce Runge's function to $5 times 10^(-
  15)$.

Berrut and Trefethen tell the whole story in
[Barycentric Lagrange interpolation](https://doi.org/10.1137/S0036144502417715)
(2004).

## Exercise

Write `weights(xs)` and `evaluate(xs, ys, w, x)`.

```exercise
barycentric
```
