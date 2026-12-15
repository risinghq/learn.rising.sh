# Derivatives from values

A program often has a function it can evaluate but cannot differentiate on
paper: the output of a simulation, or a table of measurements. A derivative is
the limit of a slope, so we estimate it with a small step $h$.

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

Compare them on $sin$ at $x = 1$, where the exact slope is $cos 1$:

```python
from math import cos, sin

for h in (0.1, 0.01, 0.001):
    forward = (sin(1 + h) - sin(1)) / h
    central = (sin(1 + h) - sin(1 - h)) / (2 * h)
    print(h, f"{abs(forward - cos(1)):.0e}", f"{abs(central - cos(1)):.0e}")
```

```text
0.1 4e-02 9e-04
0.01 4e-03 9e-06
0.001 4e-04 9e-08
```

A tenth of the step gives a tenth of the forward error, but a hundredth of the
central error. The forward difference is first order, the central difference is
second order. Taylor's expansion shows why: the first error term of $f ( x + h
) - f ( x - h )$ cancels.

## Do not shrink h forever

The numerator subtracts two nearly equal numbers, and a computer stores each
only to about 16 digits. Below some $h$ the rounding error grows faster than the
formula error falls.

```python
for h in (1e-5, 1e-9, 1e-13):
    central = (sin(1 + h) - sin(1 - h)) / (2 * h)
    print(h, f"{abs(central - cos(1)):.0e}")
```

```text
1e-05 1e-11
1e-09 3e-09
1e-13 2e-04
```

For central differences in double precision, $h$ near $10^(- 5)$ is a good
choice.

## Exercise

Write `central_difference(f, x, h)`. Then it must be exact for a quadratic.

```exercise
central-difference
```
