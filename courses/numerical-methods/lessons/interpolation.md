# Interpolation

You measured a quantity at a few points and want its value between them. We draw
the one polynomial that passes through every point, and then ask how far it can
stray from the function the points came from.

You need nothing from the other units.

## One polynomial through n points

Given points $( x_0 , y_0 ) , ... , ( x_(n - 1) , y_(n - 1) )$ with different
$x$, we want a polynomial of degree below $n$ through all of them. Lagrange
wrote it as a sum. Each term is $y_i$ times a basis polynomial that is 1 at
$x_i$ and 0 at every other $x_j$:

$$
p ( x ) = sum_i y_i product_(j != i) (x - x_j)/(x_i - x_j) .
$$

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


print(lagrange([0, 1, 2], [1, 3, 7], 3))
```

```text
13.0
```

The points lie on $x^2 + x + 1$, and three points fix a parabola, so the value
at 3 is $9 + 3 + 1 = 13$.

## Only one

Lagrange's sum is one polynomial through the points. There is no other. Suppose
$p$ and $q$ both have degree below $n$ and both pass through the $n$ points.
Their difference $p - q$ is zero at every $x_i$, so it has $n$ roots. A nonzero
polynomial of degree below $n$ has fewer than $n$ roots, so $p - q$ is zero
everywhere.

This is why the order of the points does not matter, and why any other method
that fits the same points, such as solving for coefficients, gives back the same
curve.

## Every point moves the whole curve

Each basis polynomial is a product over all the other points, so it is nonzero
almost everywhere. Moving one point changes the curve far away from it. Drag a
point and watch the far end:

```figure
interpolate
```

The basis polynomial for one point is small near the other points and grows
between and beyond them. A local change in the data is a global change in the
curve. The next lesson shows where that leads.

The sum costs about $n^2$ operations for each $x$: $n$ terms, each a product of
$n - 1$ factors. The third lesson brings that down to $n$.

## How far from the function

Say the points come from a smooth function, $y_i = f ( x_i )$. Write $omega ( x
)$ for the product of the distances to the points:

$$
omega ( x ) = product_(i = 0)^(n - 1) ( x - x_i ) .
$$

The error at any $x$ is

$$
f ( x ) - p ( x ) = (f^((n)) ( xi ))/(n !) omega ( x )
$$

for some $xi$ between the smallest and largest of $x$ and the points. The
formula has the same shape as Taylor's remainder. Taylor fits one point with $n$
derivatives; interpolation fits $n$ points with none.

The two factors split the error. The derivative over $n !$ belongs to the
function. $omega ( x )$ belongs to where we put the points, and it is zero at
each of them.

For $sin$, every derivative is at most 1, so the error is at most $| omega ( x
) |$ divided by $n !$. Interpolate $sin$ at $n$ equally spaced points on $[ 0 ,
1 ]$ and compare the error at 0.3 with that bound:

```python
from math import factorial, prod, sin

for n in range(2, 7):
    xs = [i / (n - 1) for i in range(n)]
    ys = [sin(x) for x in xs]
    error = abs(lagrange(xs, ys, 0.3) - sin(0.3))
    bound = prod(abs(0.3 - xi) for xi in xs) / factorial(n)
    print(n, f"{error:.1e}", f"{bound:.1e}")
```

```text
2 4.3e-02 1.0e-01
3 6.2e-03 7.0e-03
4 4.7e-05 1.1e-04
5 7.0e-06 7.9e-06
6 2.0e-07 4.4e-07
```

The error stays under the bound, and both fall fast. The $n !$ wins because
every derivative of $sin$ stays small. A function whose derivatives grow faster
than $n !$ breaks this, and the next lesson has one.

**Think.** Four points taken from $x^3 - 2 x$. What is the error of the
interpolant at 1.5?

<details data-kind="number" data-answer="0" data-abs="0.001">
<summary>Answer</summary>

Zero, up to rounding. The fourth derivative of a cubic is zero, so the error
formula gives zero everywhere. The interpolant has degree below 4 and passes
through the four points, and by uniqueness it is the cubic itself.

```python
xs = [0, 1, 2, 3]
ys = [x**3 - 2 * x for x in xs]
print(lagrange(xs, ys, 1.5), 1.5**3 - 3)
```

```text
0.375 0.375
```

</details>

## Summary

- Through $n$ points with different $x$ passes exactly one polynomial of degree
  below $n$. Lagrange's sum writes it down.
- Each basis polynomial spans the whole interval, so moving one point moves the
  whole curve.
- The sum costs about $n^2$ operations per $x$.
- The error is the $n$-th derivative over $n !$, times $omega ( x )$, the
  product of the distances to the points.

## Exercise

Write `lagrange(xs, ys, x)`. It must give back $y_i$ at each $x_i$ exactly.

```exercise
lagrange
```
