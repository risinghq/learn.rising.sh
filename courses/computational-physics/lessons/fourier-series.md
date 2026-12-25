# Fourier series

A struck string, a voice and a wobbling planet all repeat. Fourier's idea is
that any repeating signal is a sum of sines, each at a whole number of cycles
per period. This lesson builds a shape from sines, watches the sum approach it,
and finds how much of each sine a shape needs.

You need only the sine function and a loop.

## Sines add up

Take a ramp that rises from $-pi$ to $pi$ and then drops back and repeats. It is
a sawtooth. Its sine series is

$$
y(t) = 2 sum_(n=1)^infinity (-1)^(n+1) / n sin(n t)
$$

The first term is one slow sine. Each next term has more wiggles and a smaller
weight, $2/n$. Slide the number of terms and watch the sum climb toward the
ramp.

```figure
fourier-sawtooth
```

With one term the sum is a single sine. With ten, the ramp is clear in the
middle. At the jump the sum rings, and it never settles there.

## Summing in code

We sum $N$ terms and compare with the ramp at $t = 2$, where the target is 2.

```python playground
import math


def sawtooth_sum(t, terms):
    return sum(2 * (-1) ** (n + 1) / n * math.sin(n * t) for n in range(1, terms + 1))


print("target at t = 2.0 is 2.0000")
for terms in [1, 2, 5, 20, 100, 1000]:
    print(f"{terms:4d} terms: {sawtooth_sum(2.0, terms):.4f}")
```

```text
target at t = 2.0 is 2.0000
   1 terms: 1.8186
   2 terms: 2.5754
   5 terms: 1.6768
  20 terms: 2.0176
 100 terms: 2.0010
1000 terms: 1.9996
```

The error does not fall every step. It shrinks on average, like $1/N$. The sum
is a best fit in the least squares sense, which is why it can sit a little above
and a little below.

## The overshoot at the jump

Near the jump the sum does something odd. We find its highest value for more and
more terms. The ramp itself never goes above $pi = 3.1416$.

```python playground
import math


def sawtooth_sum(t, terms):
    return sum(2 * (-1) ** (n + 1) / n * math.sin(n * t) for n in range(1, terms + 1))


def highest(terms):
    steps = 40 * terms
    return max(sawtooth_sum(math.pi * k / steps, terms) for k in range(steps + 1))


print(f"jump goes from pi = {math.pi:.4f} down to -pi")
for terms in [5, 20, 80, 320]:
    print(f"{terms:4d} terms: highest value {highest(terms):.4f}")
```

```text
jump goes from pi = 3.1416 down to -pi
   5 terms: highest value 3.1654
  20 terms: highest value 3.5531
  80 terms: highest value 3.6645
 320 terms: highest value 3.6941
```

The peak does not come down to $pi$. It settles near 3.70, which is about 9 % of
the jump above the ramp. More terms squeeze the overshoot closer to the jump,
but they do not make it smaller. This is the Gibbs effect. A series of smooth
sines cannot follow a sudden step.

## Finding the weights

How do we know a shape needs weight $2/n$ on sine number $n$? Sines of different
whole numbers are orthogonal: the integral of $sin(m t) sin(n t)$ over one
period is zero unless $m = n$. Multiply the shape by $sin(n t)$ and integrate,
and only sine number $n$ survives:

$$
b_n = 1/pi integral_(-pi)^(pi) y(t) sin(n t) dif t
$$

We do the integral with the midpoint rule. Here it is for the ramp and for a
square wave that is $-1$ below zero and $+1$ above.

```python playground
import math


def sine_coefficient(f, n, slices=2000):
    h = 2 * math.pi / slices
    total = 0.0
    for k in range(slices):
        t = -math.pi + (k + 0.5) * h
        total += f(t) * math.sin(n * t) * h
    return total / math.pi


def saw(t):
    return t


def square(t):
    return 1.0 if t > 0 else -1.0


for n in range(1, 6):
    print(
        f"n = {n}: sawtooth {sine_coefficient(saw, n):+.4f}, square {sine_coefficient(square, n):+.4f}"
    )
```

```text
n = 1: sawtooth +2.0000, square +1.2732
n = 2: sawtooth -1.0000, square +0.0000
n = 3: sawtooth +0.6667, square +0.4244
n = 4: sawtooth -0.5000, square +0.0000
n = 5: sawtooth +0.4000, square +0.2547
```

The sawtooth weights are $2, -1, 2/3, -1/2, 2/5$, which is $2(-1)^(n+1)/n$. The
square wave has only odd weights, $4/(pi n)$. Its even weights are zero because
the wave looks the same after a shift of half a period with the sign flipped.
The pattern of weights is a fingerprint of the shape.

**Think.** A triangle wave has weights that fall as $1/n^2$, not $1/n$. What in
its shape makes them fall faster, and what does that do to the overshoot?

<details data-kind="written" data-id="triangle-weights">
<summary>Answer</summary>

A triangle wave has corners but no jumps. Only a jump needs strong high sines,
so its weights fall one power of $n$ faster. The sum $sum 1/n^2$ converges, so
the error shrinks everywhere at once and there is no Gibbs overshoot. Ten terms
of a triangle look finished. Ten terms of a square wave still ring.

- The triangle has corners and no jumps.
- It needs far fewer terms for the same fit.
- It has no Gibbs overshoot.

</details>

## Practice

```exercise
sawtooth-sum
sine-coefficient
```

## Summary

- A repeating signal is a sum of sines at whole numbers of cycles per period.
- The weight of sine number $n$ is $b_n = 1/pi integral y sin(n t) dif t$.
- More terms fit better on average, but near a jump the overshoot stays near 9 %
  of the jump height.
- The list of weights is the spectrum of the signal.

## To go further

Landau, Páez and Bordeianu sum the sawtooth and a half-wave to the same orders
and compare each to the shape. Try a triangle wave. It has no jump, so the
overshoot is gone and its weights fall as $1/n^2$.
