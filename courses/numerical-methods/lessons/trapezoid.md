# The trapezoid rule

An integral is an area. When there is no antiderivative, we cut the area into
thin slices and add them up. This lesson uses the simplest slice, finds the size
of its error, and meets the one case where it is far better than it looks.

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

Add slices and watch the gaps between the chords and the curve close:

```figure
trapezoid
```

## The size of the error

On one slice, the chord misses the curve by a parabola-shaped sliver. Its area
is $h^3 f '' / 12$, with $f ''$ taken somewhere in the slice. There are $n = (
b - a ) / h$ slices, so the total error is

$$
integral_a^b f - T ( h ) approx - (b - a)/12 h^2 overline(f '') ,
$$

where $overline(f '')$ is the average of $f ''$ over $[ a , b ]$. The sign says
the rule underestimates where the curve bends down, since the chords run below
it, and overestimates where it bends up. Check the size on $sin$ over $[ 0 , pi
]$, where the exact area is 2 and the average of $f '' = - sin$ is $- 2 / pi$:

```python
from math import pi, sin


def trapezoid(f, a, b, n):
    h = (b - a) / n
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)


for n in (4, 8, 16):
    h = pi / n
    predicted = pi * h**2 * (2 / pi) / 12
    print(n, f"{abs(trapezoid(sin, 0, pi, n) - 2):.2e}", f"{predicted:.2e}")
```

```text
4 1.04e-01 1.03e-01
8 2.58e-02 2.57e-02
16 6.43e-03 6.43e-03
```

The formula predicts the error to two or three digits. Doubling $n$ cuts it to a
quarter: the rule is second order, like the central difference. Like the central
difference, its error is a series in even powers of $h$, so the Richardson trick
of the last lesson applies. The next lesson uses it.

## Periodic functions

The full error series, due to Euler and Maclaurin, has a term for each even
power of $h$:

$$
integral_a^b f - T ( h ) = - h^2 / 12 ( f ' ( b ) - f ' ( a ) ) + h^4 / 720 ( f^((3)) ( b ) - f^((3)) ( a ) ) - ... .
$$

Every term holds a difference of derivatives at the two ends. When $f$ is smooth
and periodic and $[ a , b ]$ covers one full period, the derivatives at the two
ends match, and every term vanishes. The error then falls faster than any power
of $h$. Try $e^(cos x)$ over $[ 0 , 2 pi ]$, whose exact integral is $2 pi I_0 (
1 )$, with $I_0 ( 1 ) approx 1.2660658777520082$:

```python
from math import cos, exp, pi


def trapezoid(f, a, b, n):
    h = (b - a) / n
    inner = sum(f(a + i * h) for i in range(1, n))
    return h * (f(a) / 2 + inner + f(b) / 2)


def f(x):
    return exp(cos(x))


exact = 2 * pi * 1.2660658777520082
for n in (2, 4, 8, 16):
    print(n, f"{abs(trapezoid(f, 0, 2 * pi, n) - exact):.0e}")
```

```text
2 2e+00
4 3e-02
8 1e-06
16 2e-15
```

Sixteen slices give full double precision. From 4 slices to 8 the error falls by
a factor of about 26000, where a second-order rule would only divide it by 4.

**Think.** Over a full period, Simpson's rule gives errors $7 times 10^(- 1)$,
$5 times 10^(- 1)$, $10^(- 2)$ and $4 times 10^(- 7)$ for the same $n$. Why does
the higher-order rule lose?

<details data-kind="written" data-id="simpson-loses">
<summary>Answer</summary>

Simpson's weights 1, 4, 2, 4, 1 treat the points unequally. On a periodic
function every point of the period plays the same part, and the trapezoid rule
weights them all equally. Simpson's rule with $n$ slices is $( 4 T_n - T_(n / 2)
) / 3$, where $T_n$ is the trapezoid rule with $n$ slices. There is no $h^2$
term left to cancel, so the mix only brings back a third of the error of $T_(n /
2)$, the rule with half the points: $4 times 10^(- 7)$ is a third of $1.3 times
10^(- 6)$. For periodic data such as angles, orbits or signals, the plain
trapezoid rule is the right choice.

- On a full period every point counts the same, and Simpson weights them
  unequally.
- The trapezoid rule has no $h^2$ error left there for Simpson to cancel.
- Simpson mixes in the rule with half the points, and a third of its error.

</details>

## Summary

- The trapezoid rule joins neighbouring points with chords and adds the areas.
- Its error is about $( b - a ) h^2 overline(f '') / 12$: second order, and
  predictable from the second derivative.
- The error is a series in $h^2$, so Richardson extrapolation applies.
- Over a full period of a smooth periodic function, every error term vanishes
  and the rule converges faster than any power of $h$.

## Exercise

Write `trapezoid(f, a, b, n)`.

```exercise
trapezoid
```
