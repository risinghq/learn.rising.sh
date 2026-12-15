# Newton's method

Bisection gains one bit per step. Newton's method roughly doubles the number of
correct digits per step, when it works. It pays for that by using the slope of
the function.

You need the previous lesson.

## Follow the tangent

At a guess $x$, the tangent line to $f$ is a good stand-in for $f$ nearby. The
tangent crosses zero at

$$
x_"new" = x - (f ( x ))/(f ' ( x )) .
$$

Use that point as the next guess. For $f ( x ) = x^2 - 2$ the slope is $2 x$:

```python
from math import sqrt

x = 1.0
for step in range(1, 5):
    x = x - (x**2 - 2) / (2 * x)
    print(step, abs(x - sqrt(2)) < 1e-3, f"{abs(x - sqrt(2)):.0e}")
```

```text
1 False 9e-02
2 False 2e-03
3 True 2e-06
4 True 2e-12
```

The error goes from $10^(- 2)$ to $10^(- 3)$ to $10^(- 6)$ to $10^(- 12)$. Each
step squares the error. Bisection needs about 40 steps for the same result.

## When it fails

The method divides by $f ' ( x )$. A guess where the slope is zero cannot move.
A guess far from the root can jump somewhere worse. So a good implementation
takes a step limit, stops when the step is tiny, and raises an error when it
runs out.

```python
def newton(f, df, x, tol=1e-12, limit=50):
    for _ in range(limit):
        step = f(x) / df(x)
        x -= step
        if abs(step) < tol:
            return x
    raise ValueError("no convergence")


print(round(newton(lambda x: x**3 - 2 * x - 5, lambda x: 3 * x**2 - 2, 2.0), 6))
```

```text
2.094551
```

## Exercise

Write `newton(f, df, x0, tol, limit)`. It returns a root, and raises
`ValueError` when `limit` steps do not reach `tol`.

```exercise
newton-root
```
