# Bisection

Some equations have no formula for the answer. $x^2 = 2$ does, but $cos x = x$
does not. A computer finds such a root by narrowing down where it must be. This
lesson does that with the simplest method, and then finds the one place where
even that method can hang.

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

**Think.** $1 / x$ is $-1$ at $x = -1$ and $1$ at $x = 1$. Does it have a root
in $[ -1 , 1 ]$?

<details data-kind="written" data-id="one-over-x">
<summary>Answer</summary>

No. $1 / x$ is never zero. It changes sign by jumping through infinity at $x =
0$, so it is not continuous on the interval and the argument does not apply.
Bisection on $[ - 1 , 2 ]$ closes in on 0, the jump, and reports it as a root.
On $[ - 1 , 1 ]$ the first midpoint is 0, and Python raises `ZeroDivisionError`.

- No, it has no root.
- The sign change comes from a jump through infinity at $x = 0$.
- The function is not continuous, so the sign argument does not apply.

</details>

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

Move the slider to take the steps one at a time. The band is the interval that
still holds the root. The dot is the next midpoint.

```figure
bisect
```

The method never looks at how large $f$ is, only at its sign. A point where $f$
is tiny can still be the wrong half of the band.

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

**Calculate.** How many steps does a width below $10^(- 12)$ need, from the same
interval?

<details data-kind="number" data-answer="41">
<summary>Answer</summary>

$log_2 ( 2 / 10^(- 12) ) approx 40.9$, so 41 steps. Six more correct digits cost
20 more steps: about 3.3 steps per digit, whatever the function.

</details>

## Where halving stops

### Before you run it, guess

The loop below halves until the midpoint equals one of the ends. In exact
arithmetic that never happens. How many halvings does Python do?

1. It never stops.
2. About 20.
3. About 50.
4. About 1000.

<details data-answer="3">
<summary>Result</summary>

The third: 53 halvings. A float near 1.4 carries 53 bits, so after 53 halvings
`lo` and `hi` are two neighbouring floats with nothing between them. Their
midpoint rounds back onto one of them.

</details>

```python
lo, hi = 0.0, 2.0
halvings = 0
while True:
    mid = (lo + hi) / 2
    if mid == lo or mid == hi:
        break
    if f(lo) * f(mid) <= 0:
        hi = mid
    else:
        lo = mid
    halvings += 1

print(halvings, lo, hi)
```

```text
53 1.414213562373095 1.4142135623730951
```

So a stopping rule like `hi - lo > 1e-20` never becomes false here: the width
cannot fall below $2.2 times 10^(- 16)$, the gap between floats near 1.4. The
loop runs forever. A careful bisection also stops when the midpoint is no longer
strictly inside.

## A careful bisection

Put the pieces in one function. Check the signs first, keep $f ( "lo" )$ so it
is not computed again, and stop on either the width or the float limit:

```python
from math import cos


def bisect(f, a, b, tol):
    fa = f(a)
    if fa * f(b) > 0:
        raise ValueError("f(a) and f(b) have the same sign")
    while b - a > tol:
        mid = (a + b) / 2
        if mid in (a, b):
            break
        fm = f(mid)
        if fa * fm <= 0:
            b = mid
        else:
            a, fa = mid, fm
    return (a + b) / 2


print(round(bisect(lambda x: cos(x) - x, 0.0, 1.0, 1e-9), 8))
print(bisect(f, 0.0, 2.0, 1e-30))
```

```text
0.73908513
1.414213562373095
```

The second call asks for more than floats can give and still returns.

**Think.** $f ( x ) = ( x - 0.1 ) ( x - 0.2 ) ( x - 0.9 )$ has three roots in $[
0 , 1 ]$. Which one does `bisect` return, and does it tell you about the others?

<details data-kind="written" data-id="three-roots">
<summary>Answer</summary>

It returns 0.9. The value is negative at 0, positive at 1 and negative at the
midpoint 0.5, so the first step keeps the right half and throws away two roots.
Nothing in the output says so. If a function may have several roots, scan it on
a grid first and run `bisect` once for each sign change. Even a scan misses two
roots that sit closer than its step.

- It returns 0.9, because the sign at 0.5 picks the right half.
- It never reports that there were others.
- Scan for sign changes first, then bisect each one.

</details>

## Summary

- A sign change on a continuous function traps a root.
- Each step halves the interval: one bit per step, about 3.3 steps per decimal
  digit.
- You know the number of steps before you start.
- Floats stop the halving after about 53 steps; stop when the midpoint is no
  longer inside.

## Exercise

Write `bisect(f, a, b, tol)`. It returns a point within `tol` of a root of `f`
in $[ a , b ]$.

```exercise
find-root
```
