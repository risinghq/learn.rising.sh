# Bisection

Some equations have no formula for the answer. $x^2 = 2$ does, but $cos x = x$
does not. A computer finds such a root by narrowing down where it must be. This
lesson does that with the simplest method.

You need Python functions and loops.

## Trap the root

A continuous function that is negative at one end of an interval and positive at
the other must cross zero between them. So the signs of $f ( a )$ and $f ( b )$
tell us a root is inside $[ a , b ]$ before we know where.

```python
def f(x):
    return x**2 - 2


print(f(0.0), f(2.0))
```

```text
-2.0 2.0
```

The signs differ, so a root of $x^2 - 2$ lies between 0 and 2.

## Halve the interval

Look at the middle point. If $f ( a )$ and $f ( "mid" )$ have different signs,
the root is in the left half. Otherwise it is in the right half. Either way the
interval is half as wide and still holds the root.

```python
lo, hi = 0.0, 2.0
for _ in range(20):
    mid = (lo + hi) / 2
    if f(lo) * f(mid) <= 0:
        hi = mid
    else:
        lo = mid

print(round((lo + hi) / 2, 5))
```

```text
1.41421
```

Twenty halvings turned a width of 2 into $2 / 2^20$, about two millionths.

## How many steps

Each step halves the width, so after $n$ steps the width is $( b - a ) / 2^n$.
You can choose $n$ before you start. For a width below $10^(- 6)$ starting from
2:

```python
from math import ceil, log2

print(ceil(log2(2 / 1e-6)))
```

```text
21
```

Bisection never fails when the signs differ, but it gains only one bit of the
answer per step.

## Exercise

Write `bisect(f, a, b, tol)`. It returns a point within `tol` of a root of `f`
in $[ a , b ]$.

```exercise
find-root
```
