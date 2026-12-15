# Simpson's rule

A straight line is a rough fit to a curve. A parabola fits much better.
Simpson's rule runs a parabola through each pair of slices.

You need the trapezoid rule.

## Weights 1, 4, 2, 4, 1

A parabola through three points $a$, $m$ and $b$ has area

$$\frac{b - a}{6}\bigl(f(a) + 4 f(m) + f(b)\bigr).$$

Join $n$ slices, where $n$ is even, and every odd point gets weight 4, every
even inner point gets weight 2, and the ends get weight 1:

$$\int_a^b f \approx \frac{h}{3}\bigl(f_0 + 4f_1 + 2f_2 + 4f_3 + \dots + 4f_{n-1} + f_n\bigr).$$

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

## Exercise

Write `simpson(f, a, b, n)`. It must reject an odd `n`, because pairs of slices
need an even count.

```exercise
simpson
```
