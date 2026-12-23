# Newton's method

Bisection gains one bit per step whatever the function. Newton's method uses the
slope as well as the value, and near a root it doubles the number of correct
digits per step. This lesson measures that speed, then breaks the method three
ways: a cycle, a runaway, and a root that slows it to a crawl.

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
    print(step, f"{abs(x - sqrt(2)):.0e}")
```

```text
1 9e-02
2 2e-03
3 2e-06
4 2e-12
```

Four steps reach the twelfth digit. Bisection from $[ 0 , 2 ]$ needs 41 steps
for the same width.

Move the slider to choose the start. Each step goes up to the curve, then along
the tangent down to the axis.

```figure
newton
```

## Why the digits double

Write $e$ for the distance from the guess to the root $r$. Taylor's theorem
around the guess gives

$$
e_"new" approx (f '' ( r ))/(2 f ' ( r )) e^2 .
$$

The new error is a constant times the old error squared. Check it: divide each
new error by the square of the one before.

```python
x = 1.0
err = abs(x - sqrt(2))
for step in range(1, 4):
    x = x - (x**2 - 2) / (2 * x)
    new = abs(x - sqrt(2))
    print(step, f"{new / err**2:.3f}")
    err = new
```

```text
1 0.500
2 0.333
3 0.353
```

The ratio settles at $2 / ( 2 dot 2 sqrt(2) ) approx 0.354$. This is **quadratic
convergence**: an error of $10^(- 6)$ becomes about $10^(- 12)$. It holds only
close to the root, where the Taylor step is accurate. Far away the method can do
anything, as the next three sections show.

## A cycle

Set the slider to 0. The curve is $x^3 - 2 x + 2$, and the guesses go 0, 1, 0, 1
forever:

```python
def f(x):
    return x**3 - 2 * x + 2


def df(x):
    return 3 * x**2 - 2


x = 0.0
for _ in range(6):
    x = x - f(x) / df(x)
    print(x, end=" ")
print()
```

```text
1.0 0.0 1.0 0.0 1.0 0.0
```

The tangent at 0 lands on 1, and the tangent at 1 lands back on 0. The root at
$-1.769$ is never reached.

**Think.** The slider starts at $-2$, where the method works. Try the starts
0.8, 1.0, 1.2, 1.8 and 2.0. Which of them reach the root?

<details data-kind="written" data-id="which-starts">
<summary>Answer</summary>

0.8, 1.2 and 2.0 reach it; 1.0 and 1.8 fall into the cycle. Starts that work and
starts that fail sit side by side: 0.95 reaches the root too. The cycle pulls in
every start whose guesses come near 0 or 1, and which ones do depends on the
whole path, not on how close the start is to the root.

- 0.8, 1.2 and 2.0 reach the root.
- 1.0 and 1.8 fall into the cycle.
- Working and failing starts sit side by side, so closeness to the root does not
  decide.

</details>

## A runaway

The arctangent has one root, at 0, and its slope is $1 / ( 1 + x^2 )$. From 1
the method converges. From 1.5 each tangent is flatter than the last, and each
guess lands further out:

```python
from math import atan

for start in (1.0, 1.5):
    x = start
    guesses = []
    for _ in range(5):
        x = x - atan(x) * (1 + x**2)
        guesses.append(f"{x:.3g}")
    print(start, " ".join(guesses))
```

```text
1.0 -0.571 0.117 -0.00106 7.96e-10 0
1.5 -1.69 2.32 -5.11 32.3 -1.58e+03
```

### Before you run it, guess

Where does the start stop working? Somewhere between 1 and 1.5 is a start whose
first guess is exactly its own negative. From there the method cycles between
two points.

1. About 1.1.
2. About 1.39.
3. About 1.49.

<details data-answer="2">
<summary>Result</summary>

About 1.39. Below it the guesses shrink toward 0; above it they grow. A start a
hundredth away from it decides between the root and infinity.

</details>

## A slow root

$( x - 1 )^2$ touches zero at 1 without crossing it. Bisection cannot trap that
root, since the sign never changes. Newton's method finds it, but the slope goes
to zero along with the value:

```python
x = 2.0
for step in range(1, 6):
    x = x - (x - 1) ** 2 / (2 * (x - 1))
    print(step, x - 1)
```

```text
1 0.5
2 0.25
3 0.125
4 0.0625
5 0.03125
```

The error halves each step: as slow as bisection. At a root where $f '$ is also
zero, the step $f / f '$ is only half the distance to the root.

It gets worse in floating point. Expand the square to $x^2 - 2 x + 1$ and keep
stepping. Near 1 the three terms cancel, and the rounding in them is larger than
the true value once $| x - 1 |$ falls below about $10^(- 8)$:

```python
x = 2.0
for _ in range(60):
    slope = 2 * x - 2
    if slope == 0:
        break
    x = x - (x * x - 2 * x + 1) / slope
print(f"{x - 1:.1e}")
```

```text
7.5e-09
```

A double root can be found to about half the digits a float holds. This is not a
defect in the method: near such a root, a whole interval of $x$ gives an $f$
that rounds to zero.

## A careful Newton

Put the failures into the function. It stops when a step is tiny, raises when
the slope is zero, and raises when a step limit runs out, since a cycle or a
runaway never ends on its own:

```python
def newton(f, df, x, tol=1e-12, limit=50):
    for _ in range(limit):
        slope = df(x)
        if slope == 0:
            raise ValueError(f"flat tangent at {x}")
        step = f(x) / slope
        x -= step
        if abs(step) < tol:
            return x
    raise ValueError(f"no convergence in {limit} steps")


print(round(newton(lambda x: x**3 - 2 * x - 5, lambda x: 3 * x**2 - 2, 2.0), 6))
try:
    newton(f, df, 0.0)
except ValueError as error:
    print(error)
```

```text
2.094551
no convergence in 50 steps
```

## To think about

- Newton's method needs $f '$. What do you do when you only have a program that
  computes $f$?
- Bisection never fails on a sign change, and Newton's method is fast near the
  root. How would you combine them?

The next two lessons answer these.

## Summary

- Newton's method follows the tangent: $x_"new" = x - f ( x ) / f ' ( x )$.
- Near a simple root the error squares each step, so the correct digits double.
- Far from the root it can cycle or run away. Always cap the steps.
- At a double root it is only as fast as bisection, and floats give about half
  the digits.

## Exercise

Write `newton(f, df, x0, tol, limit)`. It returns a root, and raises
`ValueError` when `limit` steps do not reach `tol`.

```exercise
newton-root
```
