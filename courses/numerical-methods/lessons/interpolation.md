# Interpolation

You measured a quantity at a few points and want its value between them. We draw
the one polynomial that passes through every point.

You need nothing from the other units.

## One polynomial through n points

Given points $( x_0 , y_0 ) , ... , ( x_(n - 1) , y_(n - 1) )$ with different
$x$, there is exactly one polynomial of degree below $n$ through all of them.
Lagrange wrote it as a sum. Each term is $y_i$ times a basis polynomial that is
1 at $x_i$ and 0 at every other $x_j$:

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

## More points is not always better

Interpolate $1 / ( 1 + 25 x^2 )$ at equally spaced points. The fit gets worse at
the ends as the degree rises:

```python
def runge(x):
    return 1 / (1 + 25 * x**2)


for n in (5, 11):
    xs = [-1 + 2 * i / (n - 1) for i in range(n)]
    ys = [runge(x) for x in xs]
    print(n, round(abs(lagrange(xs, ys, 0.95) - runge(0.95)), 2))
```

```text
5 0.2
11 1.88
```

Eleven points give a larger error near the edge than five. A low degree on a few
nearby points, or points packed toward the ends, behaves better.

## Exercise

Write `lagrange(xs, ys, x)`. It must give back $y_i$ at each $x_i$ exactly.

```exercise
lagrange
```
