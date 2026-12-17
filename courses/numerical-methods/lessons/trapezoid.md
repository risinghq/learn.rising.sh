# The trapezoid rule

An integral is an area. When there is no antiderivative, we cut the area into
thin slices and add them up. This lesson uses the simplest slice.

You need the previous lesson.

## One slice

Between $a$ and $b$, join the two ends of the curve with a straight line. The
area under that line is a trapezoid:

$$
integral_a^b f approx ( b - a ) thin (f ( a ) + f ( b ))/2 .
$$

## Many slices

Cut $[ a , b ]$ into $n$ equal slices of width $h = ( b - a ) / n$, and add the
trapezoids. Each inner point belongs to two slices and counts fully. The two end
points count half:

$$
integral_a^b f approx h lr((inline(1/2) f ( a ) + f ( a + h ) + ... + f ( b - h ) + inline(1/2) f ( b ))) .
$$

```python
from math import pi, sin


def trapezoid(f, a, b, n):
    h = (b - a) / n
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)


for n in (4, 8, 16):
    print(n, f"{abs(trapezoid(sin, 0, pi, n) - 2):.1e}")
```

```text
4 1.0e-01
8 2.6e-02
16 6.4e-03
```

The exact area under $sin$ from 0 to $pi$ is 2. Doubling $n$ cuts the error to a
quarter: the rule is second order, like the central difference.

## Exercise

Write `trapezoid(f, a, b, n)`.

```exercise
trapezoid
```
