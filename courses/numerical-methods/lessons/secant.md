# The secant method

Newton's method needs the derivative. Often you only have a program that
computes $f$: a simulation, a measurement, a function too long to differentiate
by hand. The secant method replaces the tangent with a line through the last two
guesses. It is a little slower per step, and faster per call to $f$.

You need the previous lesson.

## Replace the tangent

The tangent at $x_1$ has slope $f ' ( x_1 )$. The line through two points on the
curve, $( x_0 , f ( x_0 ) )$ and $( x_1 , f ( x_1 ) )$, has slope

$$
( f ( x_1 ) - f ( x_0 ) ) / ( x_1 - x_0 ) .
$$

When the two points are close, that is nearly the tangent's slope. Put it in
Newton's step in place of $f '$:

$$
x_2 = x_1 - f ( x_1 ) ( x_1 - x_0 ) / ( f ( x_1 ) - f ( x_0 ) ) .
$$

Then drop $x_0$ and repeat with $x_1$ and $x_2$. The method needs two starting
points, but they do not have to bracket the root.

```python
from math import sqrt


def f(x):
    return x**2 - 2


a, b = 1.0, 2.0
for step in range(1, 7):
    a, b = b, b - f(b) * (b - a) / (f(b) - f(a))
    print(step, f"{abs(b - sqrt(2)):.0e}")
```

```text
1 8e-02
2 1e-02
3 4e-04
4 2e-06
5 3e-10
6 2e-16
```

Newton's method reached $2 times 10^(- 12)$ in four steps from 1. The secant
method needs six steps for the same digits.

Move the slider to choose the first point. The second stays at 3. Each line runs
through the last two points on the curve, and where it crosses the axis is the
next guess.

```figure
secant
```

## The golden order

Newton's error squares each step: the exponent of the error doubles. For the
secant method, compare how much the exponent grows. If $e_2 approx C e_1^p$,
then $p$ is the ratio of successive log-ratios of the errors:

```python
from math import log

a, b = 1.0, 2.0
errors = []
for _ in range(5):
    a, b = b, b - f(b) * (b - a) / (f(b) - f(a))
    errors.append(abs(b - sqrt(2)))
for e0, e1, e2 in zip(errors, errors[1:], errors[2:]):
    print(f"{log(e2 / e1) / log(e1 / e0):.2f}")
```

```text
2.02
1.50
1.67
```

The numbers swing around 1.6 and settle at $( 1 + sqrt(5) ) / 2 approx 1.618$,
the golden ratio. The reason: the new error is a constant times the product of
the two before it, $e_2 approx C e_1 e_0$. Taking logs gives Fibonacci's rule
for the exponents, and the ratio of Fibonacci numbers tends to the golden ratio.

**Think.** The order is 1.618 against Newton's 2. Why can the secant method
still win?

<details data-kind="written" data-id="secant-wins">
<summary>Answer</summary>

Each Newton step calls $f$ and $f '$. Each secant step calls $f$ once, because
the value at the older point is kept from the step before. Two secant steps cost
the same as one Newton step, and they raise the error to the power $1.618^2
approx 2.6$, which beats 2.

- A secant step calls $f$ once. A Newton step calls $f$ and $f '$.
- Two secant steps cost the same as one Newton step.
- Two secant steps give order $1.618^2 approx 2.6$, which beats 2.

</details>

## Count the calls

Solve $cos x = x$ both ways and count every call, to $f$ and to $f '$ alike:

```python
from math import cos, sin

calls = 0


def g(x):
    global calls
    calls += 1
    return cos(x) - x


def dg(x):
    global calls
    calls += 1
    return -sin(x) - 1


x = 1.0
while True:
    step = g(x) / dg(x)
    x -= step
    if abs(step) < 1e-12:
        break
print("newton", x, calls)

calls = 0
a, b = 0.0, 1.0
fa, fb = g(a), g(b)
while True:
    step = fb * (b - a) / (fb - fa)
    a, fa = b, fb
    b -= step
    if abs(step) < 1e-12:
        break
    fb = g(b)
print("secant", b, calls)
```

```text
newton 0.7390851332151607 10
secant 0.7390851332151607 7
```

Same root, to the last digit, for 7 calls instead of 10. When $f$ is a
simulation that takes a minute, that is the number that matters.

## A flat secant

The step divides by $f ( x_1 ) - f ( x_0 )$. When the two values are equal, the
line is flat and never crosses the axis. For $x^2 - 2$, the points $-1$ and $1$
sit at the same height:

```python
a, b = -1.0, 1.0
try:
    print(b - f(b) * (b - a) / (f(b) - f(a)))
except ZeroDivisionError as error:
    print(type(error).__name__)
```

```text
ZeroDivisionError
```

The same happens by accident late in a run. When both points sit on the root to
the last bit, both values are zero.

The secant method can also cycle or run away, just as Newton's method can. It
has the same weakness: nothing keeps the guesses near the root.

## A careful secant

Keep the value at the older point, so each step calls $f$ once. Return early
when $f$ is exactly zero, raise on a flat secant, and cap the steps:

```python
def secant(f, x0, x1, tol=1e-12, limit=50):
    f0, f1 = f(x0), f(x1)
    for _ in range(limit):
        if f1 == 0:
            return x1
        if f1 == f0:
            raise ValueError(f"flat secant at {x1}")
        step = f1 * (x1 - x0) / (f1 - f0)
        x0, f0 = x1, f1
        x1 -= step
        if abs(step) < tol:
            return x1
        f1 = f(x1)
    raise ValueError(f"no convergence in {limit} steps")


print(round(secant(lambda x: cos(x) - x, 0.0, 1.0), 6))
try:
    secant(f, -1.0, 1.0)
except ValueError as error:
    print(error)
```

```text
0.739085
flat secant at 1.0
```

## Summary

- The secant method uses the line through the last two guesses in place of the
  tangent. It needs no derivative.
- Its order is the golden ratio, 1.618, against Newton's 2.
- It calls $f$ once per step, so per call it is usually faster than Newton's
  method.
- It fails where the secant is flat, and it can wander like Newton's method. Cap
  the steps.

## Exercise

Write `secant(f, x0, x1, tol, limit)`. It calls `f` once per step, returns a
root, and raises `ValueError` on a flat secant or when `limit` steps do not
reach `tol`.

```exercise
secant-root
```
