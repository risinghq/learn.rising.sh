# Derivatives from values

A program often has a function it can evaluate but cannot differentiate on
paper: the output of a simulation, or a table of measurements. A derivative is
the limit of a slope, so we estimate it with a small step $h$. The step cannot
be too large or too small, and this lesson finds where it should sit.

You need the previous unit.

## Forward and central differences

The forward difference looks one step ahead:

$$
f ' ( x ) approx (f ( x + h ) - f ( x ))/h .
$$

The central difference looks one step each way:

$$
f ' ( x ) approx (f ( x + h ) - f ( x - h ))/(2 h) .
$$

Taylor's expansion gives the error of each. Write

$$
f ( x plus.minus h ) = f ( x ) plus.minus h f ' ( x ) + h^2 / 2 f '' ( x ) plus.minus h^3 / 6 f^((3)) ( x ) + ... .
$$

The forward difference keeps the $h^2$ term, so it is off by about $h f '' ( x )
/ 2$. In the central difference the $h^2$ terms cancel, and the first term left
is $h^2 f^((3)) ( x ) / 6$. The forward difference is first order, the central
difference is second order.

## Two errors

The formulas assume exact arithmetic. A computer stores each value of $f$ with a
relative error up to $epsilon approx 2.2 times 10^(- 16)$, and the numerator
subtracts two nearly equal numbers. Their rounding errors stay while their
leading digits cancel. Dividing by $h$ blows the rounding error up to about
$epsilon abs(f ( x )) / h$.

So the central difference carries two errors, one that falls with $h$ and one
that grows as $h$ shrinks:

$$
E ( h ) approx h^2 / 6 abs(f^((3)) ( x )) + epsilon / h abs(f ( x )) .
$$

Watch both on $sin$ at $x = 1$, where the exact slope is $cos 1$:

```python
from math import cos, sin

for k in range(1, 15):
    h = 10.0**-k
    forward = (sin(1 + h) - sin(1)) / h
    central = (sin(1 + h) - sin(1 - h)) / (2 * h)
    print(f"{h:.0e}", f"{abs(forward - cos(1)):.0e}", f"{abs(central - cos(1)):.0e}")
```

```text
1e-01 4e-02 9e-04
1e-02 4e-03 9e-06
1e-03 4e-04 9e-08
1e-04 4e-05 9e-10
1e-05 4e-06 1e-11
1e-06 4e-07 3e-11
1e-07 4e-08 2e-10
1e-08 3e-09 3e-09
1e-09 5e-08 3e-09
1e-10 6e-08 6e-08
1e-11 1e-06 1e-06
1e-12 4e-05 1e-05
1e-13 7e-04 2e-04
1e-14 4e-03 4e-03
```

Down to $h = 10^(- 5)$ the central error falls a hundredfold per step, as second
order says. Past it the error climbs again, and by $h = 10^(- 14)$ only two
digits are right. Drag the step and see where each method bottoms out:

```figure
derivative-error
```

## The best step

The smallest $E ( h )$ sits where the two terms are about equal. Setting $h^2
approx epsilon / h$ gives $h approx epsilon^(1 / 3)$, and the error there is
about $epsilon^(2 / 3)$. For the forward difference, $h approx epsilon / h$
gives $h approx sqrt(epsilon)$ and an error near $sqrt(epsilon)$.

```python
import sys

eps = sys.float_info.epsilon
print(f"{eps:.2e}", f"{eps**0.5:.1e}", f"{eps ** (1 / 3):.1e}")
```

```text
2.22e-16 1.5e-08 6.1e-06
```

That matches the table. The forward difference is best near $h = 10^(- 8)$ with
8 right digits; the central difference is best near $h = 10^(- 5)$ with 11.
These are rules of thumb for a function whose value and derivatives are near 1.
Scale $h$ with $abs(x)$ when $x$ is large, so that $x + h$ still differs from
$x$.

**Think.** A forward difference with $h = 10^(- 8)$ and a central difference
with $h = 10^(- 8)$ give the same error in the table. Why?

<details data-kind="written" data-id="same-error">
<summary>Answer</summary>

At $h = 10^(- 8)$ the forward difference sits at its best step and the central
difference is far past its own. Rounding sets the error of both, and rounding
does not care about the order of the method: every difference quotient loses the
same digits to cancellation, near $epsilon / h$.

- At this step rounding sets the error of both methods.
- Rounding does not depend on the order of the method.
- Every difference quotient loses the same digits to cancellation, near $epsilon
  / h$.

</details>

## A step with no cancellation

When $f$ accepts complex numbers, there is a way around the rounding error. Step
along the imaginary axis:

$$
f ( x + i h ) = f ( x ) + i h f ' ( x ) - h^2 / 2 f '' ( x ) + ... .
$$

The imaginary part divided by $h$ is $f ' ( x )$ with an error of order $h^2$,
and nothing is subtracted.

```python
import cmath
from math import cos

for h in (1e-5, 1e-10, 1e-100):
    slope = cmath.sin(1 + 1j * h).imag / h
    print(f"{h:.0e}", f"{abs(slope - cos(1)):.0e}")
```

```text
1e-05 9e-12
1e-10 0e+00
1e-100 0e+00
```

With $h = 10^(- 100)$ the slope is right to the last bit. This is the **complex
step**. It needs $f$ to be written with operations that accept complex input,
such as `cmath` in place of `math`, and to contain no `abs`, comparison or
branch on the value. A simulation or a measurement does not qualify, so the
central difference stays the everyday tool.

## Summary

- The forward difference is first order and the central difference is second
  order, from Taylor's expansion.
- Rounding adds an error near $epsilon abs(f) / h$ that grows as $h$ shrinks.
- The best central step is near $epsilon^(1 / 3) approx 6 times 10^(- 6)$, with
  about 11 right digits. The best forward step is near $sqrt(epsilon) approx
  10^(- 8)$, with about 8.
- The complex step subtracts nothing, so it reaches full precision when $f$
  takes complex input.

## Exercise

Write `central_difference(f, x, h)`. It must be exact for a quadratic.

```exercise
central-difference
```
