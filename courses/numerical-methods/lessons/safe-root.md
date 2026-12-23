# Safe Newton

Bisection never fails on a sign change, but it gains one bit per call. Newton's
method doubles the digits near a root, and far from it the guesses can run away.
Joined, they give a method that is as safe as bisection and, on most problems,
as fast as Newton's method: keep the bracket, try a Newton step, and halve when
the step leaves the bracket.

You need the bisection and Newton lessons.

## Keep the bracket

Start with $a$ and $b$ where $f$ changes sign, and the first guess $x$ at the
midpoint. Each step does three things:

1. Evaluate $f ( x )$ and replace the end of the bracket that has the same sign.
   The root stays inside $[ a , b ]$.
2. Take a Newton step from $x$.
3. If the step lands inside $( a , b )$, it is the next guess. If not, the
   midpoint is.

The guesses never leave the bracket, so they cannot run away. The runaway on the
arctangent in the Newton lesson started at 1.5, which is the midpoint of $[ - 2
, 5 ]$:

```python
from math import atan, cos, sin


def safe_root(f, df, a, b, tol=1e-12, trace=False):
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) have the same sign")
    x = (a + b) / 2
    while b - a > tol:
        fx = f(x)
        if fx == 0:
            return x
        if (fa < 0) == (fx < 0):
            a, fa = x, fx
        else:
            b = x
        slope = df(x)
        new = x - fx / slope if slope != 0 else a
        kind = "newton"
        if not a < new < b:
            new = (a + b) / 2
            kind = "halve"
        if trace:
            print(f"{kind:6} {new:10.3g}   [{a:.3g}, {b:.3g}]")
        if abs(new - x) < tol:
            return new
        x = new
    return x


def datan(x):
    return 1 / (1 + x**2)


print(safe_root(atan, datan, -2.0, 5.0, trace=True))
```

```text
newton      -1.69   [-2, 1.5]
halve      -0.097   [-1.69, 1.5]
newton   0.000608   [-0.097, 1.5]
newton   -1.5e-10   [-0.097, 0.000608]
newton          0   [-1.5e-10, 0.000608]
0.0
```

The first Newton step from 1.5 lands at $-1.69$, inside the bracket, so the
method takes it. From $-1.69$ the tangent points to 2.32, past the right end,
and the method halves instead. Plain Newton's method went to 2.32, then $-5.11$,
then 32.3. Here the midpoint, $-0.097$, is close enough for the tangent, and
three Newton steps finish the job.

A slope of zero would divide by zero. The code sends that step to $a$, which is
never inside $( a , b )$, so the step becomes a halving.

## Count the calls

Count every call to $f$ and to $f '$, and compare with bisection to the same
tolerance:

```python
def counted(f):
    def wrapper(x):
        wrapper.calls += 1
        return f(x)

    wrapper.calls = 0
    return wrapper


def bisect(f, a, b, tol=1e-12):
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) have the same sign")
    while b - a > tol:
        m = (a + b) / 2
        fm = f(m)
        if fm == 0:
            return m
        if (fa < 0) == (fm < 0):
            a, fa = m, fm
        else:
            b = m
    return (a + b) / 2


problems = [
    ("atan x", atan, datan, -2.0, 5.0),
    ("x^3 - 2x + 2", lambda x: x**3 - 2 * x + 2, lambda x: 3 * x**2 - 2, -3.0, 1.0),
    ("x^2 - 2", lambda x: x**2 - 2, lambda x: 2 * x, 0.0, 2.0),
    ("cos x - x", lambda x: cos(x) - x, lambda x: -sin(x) - 1, 0.0, 1.0),
]
for name, f, df, a, b in problems:
    f1, df1, f2 = counted(f), counted(df), counted(f)
    root = safe_root(f1, df1, a, b)
    bisect(f2, a, b)
    print(f"{name:13} {root:9.6f} {f1.calls + df1.calls:3} {f2.calls:3}")
```

```text
atan x         0.000000  13  45
x^3 - 2x + 2  -1.769292  14  44
x^2 - 2        1.414214  14  43
cos x - x      0.739085  11  42
```

The last two columns are the calls. The safe method needs 11 to 14, and
bisection needs 42 to 45. Newton's method from $x = 0$ on the cubic cycles
between 0 and 1 forever; the safe method finds the root in 14 calls.

## No sign change, no start

The method needs a bracket. $( x - 1 )^2$ touches zero at 1 without crossing it,
so no bracket exists, and the method refuses:

```python
try:
    safe_root(lambda x: (x - 1) ** 2, lambda x: 2 * (x - 1), 0.0, 3.0)
except ValueError as error:
    print(error)
```

```text
f(a) and f(b) have the same sign
```

Plain Newton's method finds that root, slowly. A method that keeps a bracket
gives up such roots in exchange for its guarantee.

## Where it is slow

$x^5$ crosses zero at 0, so a bracket exists. But the root is a multiple root,
like $( x - 1 )^2$, and there Newton's method is linear:

```python
f1, df1 = counted(lambda x: x**5), counted(lambda x: 5 * x**4)
print(safe_root(f1, df1, -1.0, 2.0), f1.calls + df1.calls)
```

```text
3.5835915874844877e-12 232
```

232 calls, where bisection needs 44. Each Newton step on $x^5$ keeps four fifths
of the guess: 0.5, 0.4, 0.32, 0.256 and so on. Every guess is positive, so only
the right end of the bracket moves. The left end stays at $-1$, the bracket
never gets shorter than 1, and nothing tells the method to halve. It stops only
when a step is shorter than the tolerance, and since the steps shrink slowly,
the result is $3.6 times 10^(- 12)$ from the root, not within $10^(- 12)$.

**Think.** What rule would catch this, without slowing the simple roots?

<details data-kind="written" data-id="catch-rule">
<summary>Answer</summary>

Halve when the Newton step is longer than half the step before it. On a simple
root the steps shrink much faster than that, so the rule never fires. On $x^5$
each step is four fifths of the last, so the rule halves every other step, and
the call count falls from 232 to 132. A rule that forces the bracket to halve
every two steps fails the other way: Newton's method often closes in from one
side, so it would halve on simple roots too and lose their speed.

- Compare each Newton step with the one before it, and halve the bracket when it
  is longer than half.
- On a simple root the steps shrink much faster, so the rule never fires.
- Halving on a fixed schedule would slow the simple roots.

</details>

Production root finders combine these ideas with more care. Brent's method, from
1973, keeps a bracket, steps by secants and by parabolas through three points,
and halves when those steps shrink too slowly. It needs no derivative. In Python
it is `scipy.optimize.brentq`, and it is the routine to reach for when $f$
changes sign on a known interval.

## Summary

- Keep a bracket, try a Newton step, and halve when the step leaves the bracket.
  The guesses can never run away.
- On a simple root the method converges like Newton's method: 11 to 14 calls
  against bisection's 42 to 45.
- It needs a sign change, so it cannot find a root where $f$ touches zero
  without crossing.
- On a multiple root Newton's steps crawl, and the method can be slower than
  bisection. Brent's method guards against this; use `scipy.optimize.brentq` in
  practice.

## Exercise

Write `safe_root(f, df, a, b, tol)`. It raises `ValueError` when `f(a)` and
`f(b)` have the same sign, keeps the root bracketed, and takes the Newton step
only when it lands inside the bracket.

```exercise
safe-root
```
