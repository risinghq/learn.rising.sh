# Adaptive Simpson

The previous lesson ended with $sqrt(x)$: nearly all of Simpson's error sat in
the first slices, and halving every slice wasted calls on the smooth part.
Adaptive integration estimates the error of each piece and splits only the
pieces that need it.

You need Simpson's rule and Richardson extrapolation.

## An error estimate for free

Take one interval. Simpson's rule on the whole interval gives $S_1$; on its two
halves, $S_2$. Both have errors of the form $c h^4$, and $S_2$ uses half the
step, so its error is about a sixteenth of $S_1$'s:

$$
I - S_1 approx 16 E , quad I - S_2 approx E .
$$

Subtract the two and the unknown $I$ drops out: $S_2 - S_1 approx 15 E$. So the
difference $d = S_2 - S_1$ measures the error of $S_2$:

$$
I - S_2 approx d / 15 .
$$

Check it on $e^x$ over shrinking intervals $[ 0 , b ]$:

```python
from math import exp


def simpson(f, a, b):
    m = (a + b) / 2
    return (b - a) / 6 * (f(a) + 4 * f(m) + f(b))


for b in (1, 0.5, 0.25):
    whole = simpson(exp, 0, b)
    halves = simpson(exp, 0, b / 2) + simpson(exp, b / 2, b)
    exact = exp(b) - 1
    print(b, f"{(halves - whole) / 15:.3e}", f"{exact - halves:.3e}")
```

```text
1 -3.615e-05 -3.701e-05
0.5 -8.731e-07 -8.783e-07
0.25 -2.403e-08 -2.407e-08
```

The estimate in the middle column matches the true error in the last one, and
the match tightens as the interval shrinks. Adding $d / 15$ to $S_2$ is one more
step of Richardson extrapolation: it cancels the $h^4$ term and leaves an error
of order $h^6$.

## Split where the error is

The estimate gives a rule. On an interval with tolerance `tol`:

- if $| d | <= 15 dot "tol"$, the error of $S_2$ is below `tol`: accept it, with
  the correction $d / 15$;
- otherwise split the interval in two and give each half `tol / 2`, so the two
  errors still add up to at most `tol`.

```python
from math import sqrt


def simpson(f, a, b):
    m = (a + b) / 2
    return (b - a) / 6 * (f(a) + 4 * f(m) + f(b))


def adaptive(f, a, b, tol):
    m = (a + b) / 2
    whole = simpson(f, a, b)
    left, right = simpson(f, a, m), simpson(f, m, b)
    d = left + right - whole
    if abs(d) <= 15 * tol:
        return left + right + d / 15
    return adaptive(f, a, m, tol / 2) + adaptive(f, m, b, tol / 2)


points = []


def counted(x):
    points.append(x)
    return sqrt(x)


result = adaptive(counted, 0, 1, 1e-6)
print(f"{result - 2 / 3:.1e}", len(points), len(set(points)))
print(sum(x < 0.01 for x in set(points)), sum(x > 0.5 for x in set(points)))
```

```text
-2.0e-08 459 105
62 8
```

The error is $2 dot 10^(- 8)$, well inside the tolerance. The method looked at
105 distinct points, and 62 of them lie below 0.01, the first hundredth of the
interval. The whole right half got 8.

Uniform Simpson with 104 slices, about the same number of points, misses by $7.7
dot 10^(- 5)$. To reach $2 dot 10^(- 8)$ it needs 32768 slices: three hundred
times the work.

Move the slider and watch the ticks below the axis, one per call to $f$. They
crowd against 0, where $sqrt(x)$ turns sharply, and stay sparse where it is
nearly straight.

```figure
adaptive
```

## Every point once

The code above made 459 calls for 105 points. Each call to `simpson` evaluates
both ends and the middle, and the halves share their ends with the whole. A
half's two ends and its middle are all points of the level above, so only its
two quarter points are new. Pass the known values down the recursion and each
split costs two calls. That is the exercise.

**Think.** The rule gives each half `tol / 2`. Why not give each half the full
`tol`?

<details data-kind="written" data-id="half-tolerance">
<summary>Answer</summary>

The errors of the pieces add. If each of two halves may be off by `tol`, their
sum may be off by `2 tol`, and after $k$ levels of splitting by $2^k$ times the
tolerance. Halving the tolerance at each split keeps the total under `tol`. In
practice the errors partly cancel and the $d / 15$ correction removes most of
each one, which is why the result above landed far inside the tolerance.

- The errors of the two halves add.
- Full `tol` on each half would allow a total of `2 tol`, and $2^k$ times `tol`
  after $k$ splits.
- Halving at each split keeps the total under `tol`.

</details>

## Summary

- Comparing Simpson on an interval with Simpson on its halves estimates the
  error: $I - S_2 approx d / 15$.
- Adding $d / 15$ is a step of Richardson extrapolation and raises the order.
- Splitting only where $| d |$ is large puts the points where $f$ is hard: for
  $sqrt(x)$, 62 of 105 points fall in the first hundredth.
- Reusing the parent's values makes each split cost two calls to $f$.

## Exercise

Write `adaptive_simpson(f, a, b, tol)` that evaluates each point once.

```exercise
adaptive-simpson
```
