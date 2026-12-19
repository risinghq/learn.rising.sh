# Simpson's rule

A straight line is a rough fit to a curve. A parabola fits much better.
Simpson's rule runs a parabola through each pair of slices. It is also the
trapezoid rule with one step of Richardson extrapolation, and that view explains
both its speed and where it slows down.

You need the trapezoid rule.

## Weights 1, 4, 2, 4, 1

A parabola through three points $a$, $m$ and $b$ has area

$$
(b - a)/6 ( f ( a ) + 4 f ( m ) + f ( b ) ) .
$$

Join $n$ slices, where $n$ is even, and every odd point gets weight 4, every
even inner point gets weight 2, and the ends get weight 1:

$$
integral_a^b f approx h/3 ( f_0 + 4 f_1 + 2 f_2 + 4 f_3 + ... + 4 f_(n - 1) + f_n ) .
$$

```python
from math import pi, sin


def simpson(f, a, b, n):
    h = (b - a) / n
    odd = sum(f(a + i * h) for i in range(1, n, 2))
    even = sum(f(a + i * h) for i in range(2, n, 2))
    return h / 3 * (f(a) + 4 * odd + 2 * even + f(b))


for n in (4, 8, 16):
    print(n, f"{abs(simpson(sin, 0, pi, n) - 2):.1e}")
```

```text
4 4.6e-03
8 2.7e-04
16 1.7e-05
```

Doubling $n$ now cuts the error to a sixteenth: the rule is fourth order. With
16 slices Simpson is 400 times closer than the trapezoid rule.

## Exact for cubics

A parabola matches a quadratic exactly, so the rule integrates every quadratic
without error. It does one degree better. Try the powers $x^k$ over $[ 0 , 1 ]$
with a single pair of slices:

```python
def simpson(f, a, b, n):
    h = (b - a) / n
    odd = sum(f(a + i * h) for i in range(1, n, 2))
    even = sum(f(a + i * h) for i in range(2, n, 2))
    return h / 3 * (f(a) + 4 * odd + 2 * even + f(b))


for k in range(5):
    print(k, simpson(lambda x: x**k, 0, 1, 2), 1 / (k + 1))
```

```text
0 1.0 1.0
1 0.5 0.5
2 0.3333333333333333 0.3333333333333333
3 0.25 0.25
4 0.20833333333333331 0.2
```

The cubic is exact too. Measure $x$ from the middle point $m$: the cubic part of
any cubic is then $( x - m )^3$, which is odd about $m$. Its area over the pair
is zero, and the rule, which weights the two ends equally, also gives zero. The
first error comes from $x^4$, which is why the error falls as $h^4$.

## Simpson is Richardson on the trapezoid rule

The trapezoid rule's error is $c h^2 + d h^4 + ...$, the same shape as the
central difference's. The previous lessons cancelled the $h^2$ term with $( 4 T
( h / 2 ) - T ( h ) ) / 3$. Do that to the trapezoid rule:

```python
from math import pi, sin


def trapezoid(f, a, b, n):
    h = (b - a) / n
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)


def simpson(f, a, b, n):
    h = (b - a) / n
    odd = sum(f(a + i * h) for i in range(1, n, 2))
    even = sum(f(a + i * h) for i in range(2, n, 2))
    return h / 3 * (f(a) + 4 * odd + 2 * even + f(b))


for n in (4, 8):
    extrapolated = (4 * trapezoid(sin, 0, pi, n) - trapezoid(sin, 0, pi, n // 2)) / 3
    print(n, extrapolated, simpson(sin, 0, pi, n))
```

```text
4 2.0045597549844207 2.0045597549844207
8 2.0002691699483877 2.0002691699483877
```

The two agree to the last digit. Expand the weights to see why. $T ( h / 2 )$
weights every inner point 1, and $T ( h )$ weights the even points 1 and skips
the odd ones. Four of the first minus one of the second gives 4 on odd points
and 3 on even ones, and the division by 3 and the halved step turn that into $h
/ 3$ times $1 , 4 , 2 , 4 , ... , 1$.

Simpson's rule is the second column of Richardson's table for areas. More
columns give rules of order 6, 8 and higher. That table is **Romberg
integration**.

## Where the order drops

Every order in this unit comes from Taylor's expansion, and Taylor's expansion
needs derivatives. The function $sqrt(x)$ on $[ 0 , 1 ]$ has a vertical tangent
at 0, so no derivative exists there. Watch the ratio of successive errors:

```python
from math import sqrt


def simpson(f, a, b, n):
    h = (b - a) / n
    odd = sum(f(a + i * h) for i in range(1, n, 2))
    even = sum(f(a + i * h) for i in range(2, n, 2))
    return h / 3 * (f(a) + 4 * odd + 2 * even + f(b))


sizes = (4, 8, 16, 32, 64)
errors = [abs(simpson(sqrt, 0, 1, n) - 2 / 3) for n in sizes]
for n, error, before in zip(sizes[1:], errors[1:], errors):
    print(n, f"{error:.1e}", f"{before / error:.1f}")
```

```text
8 3.6e-03 2.8
16 1.3e-03 2.8
32 4.5e-04 2.8
64 1.6e-04 2.8
```

A fourth-order rule would show 16. The ratio is $2.8 approx 2^(1.5)$, so the
order has fallen to 1.5. Almost all of the error sits in the first pair of
slices, next to 0. The other slices are already accurate, and refining them
wastes calls.

**Think.** Halving $h$ everywhere doubles the calls but only divides the error
by 2.8. What would a better strategy refine?

<details data-kind="written" data-id="refine-where">
<summary>Answer</summary>

Only the slices near 0, where the curve is steep and the parabola fits badly.
Far from 0 the curve is smooth and the slices are already accurate. A method
that estimates the error of each slice can split only the slices that need it.
That is adaptive integration, the next lesson.

- Refine only the slices near 0, where the curve is steep.
- Far from 0 the slices are already accurate.
- Estimate each slice's error and split only the slices that need it.

</details>

## Summary

- Simpson's rule fits a parabola to each pair of slices, with weights $1 , 4 , 2
  , 4 , ... , 1$.
- By symmetry it is exact for cubics, so its error falls as $h^4$.
- It equals $( 4 T ( h / 2 ) - T ( h ) ) / 3$: one step of Richardson on the
  trapezoid rule.
- Where $f$ has no derivatives, as $sqrt(x)$ at 0, the order drops; there it
  falls to 1.5.

## Exercise

Write `simpson(f, a, b, n)`. It must reject an odd `n`, because pairs of slices
need an even count.

```exercise
simpson
```
