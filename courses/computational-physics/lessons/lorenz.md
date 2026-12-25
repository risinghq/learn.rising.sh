# Chaos: the Lorenz system

Some systems are exact and still cannot be predicted. Two starts that differ by
one part in a million end up in different places. This lesson measures how fast
that happens.

You need RK4 from the first unit.

## Three variables, three equations

In 1963 Edward Lorenz reduced the motion of a layer of air heated from below to
three equations:

$$
dot(x) = sigma ( y - x ) wide dot(y) = x ( rho - z ) - y wide dot(z) = x y - beta z
$$

With $sigma = 10$, $rho = 28$ and $beta = 8 / 3$ the solution never settles to a
point and never repeats. The state $( x , y , z )$ wanders around two lobes, and
which lobe it is in at a given time looks random.

### Before you run it, guess

You start two copies at $( 1 , 1 , 1 )$ and $( 1.000001 , 1 , 1 )$, one
millionth apart, and integrate both with RK4. When are they as far apart as the
lobes themselves?

1. Never. A tiny difference stays tiny.
2. After about 5 time units.
3. After about 25 time units.
4. After 1000 time units.

<details data-answer="3">
<summary>Result</summary>

The third. The gap grows by a roughly constant factor per unit time, so it is
small for a long while and then jumps. The run below shows it.

</details>

## Watch the gap grow

```python playground
import math


def lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = state
    return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    k3 = f(shifted(y, k2, 0.5 * dt))
    k4 = f(shifted(y, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(y, k1, k2, k3, k4)]


dt = 0.01
a = [1.0, 1.0, 1.0]
b = [1.000001, 1.0, 1.0]
for step in range(1, 3001):
    a = rk4_step(lorenz, a, dt)
    b = rk4_step(lorenz, b, dt)
    if step % 500 == 0:
        gap = math.dist(a, b)
        print(f"t = {step * dt:>4.0f}  gap = {gap:.2e}  x = {a[0]:.3f}")
```

```text
t =    5  gap = 1.25e-06  x = -6.512
t =   10  gap = 1.76e-06  x = -4.903
t =   15  gap = 2.37e-05  x = -4.385
t =   20  gap = 1.07e-03  x = 13.473
t =   25  gap = 3.17e-01  x = -2.307
t =   30  gap = 3.36e+01  x = 9.867
```

Up to $t = 15$ the two runs agree to about five digits. Then the gap multiplies
by 45 and by 300 in the next two steps of five time units, until it reaches the
size of the attractor, about 30. After that the two runs have nothing to do with
each other.

This is exponential growth, $"gap" approx "gap"_0 thin e^(lambda t)$. The rate
$lambda$ is the Lyapunov exponent. For these parameters it is about 0.9.

**Calculate.** With $lambda = 0.9$, how much longer does the horizon get when
you make the start gap a thousand times smaller?

<details data-kind="number" data-answer="7.7" data-rel=".05">
<summary>Answer</summary>

The gap needs to grow by a thousand times more, which takes $ln ( 1000 ) / 0.9
approx 7.7$ time units. The table below measures 6 to 9.

</details>

## The horizon

The time at which two nearby starts part is the prediction horizon. It grows
only as the logarithm of the precision. For the Lorenz system, with a gap limit
of 1 and a start gap $epsilon.alt$ and RK4 at $Delta t = 0.01$:

| $epsilon.alt$ | divergence time |
| ------------- | --------------- |
| $10^(- 3)$    | 18.3            |
| $10^(- 6)$    | 24.6            |
| $10^(- 9)$    | 33.5            |

Each factor of 1000 buys 6 to 9 time units. A weather model is in the same
position: a ten times better measurement does not give ten times more days.

One more fact: the exact numbers depend on the step. With $Delta t = 0.005$ the
case $epsilon.alt = 10^(- 6)$ gives 25.2, not 24.6. The simulation is also
chaotic, so the error of each step is amplified in the same way. A single
trajectory is not a result. The horizon, and the shape of the attractor, are.

**Think.** You and a colleague run the same Lorenz code from the same start on
two different computers. At $t = 20$ the results agree. At $t = 60$ they have
nothing in common. Does one of you have a bug?

<details data-kind="written" data-id="two-computers">
<summary>Answer</summary>

Probably not. Two machines can round the last bit of a sum differently, a gap of
about $2 times 10^(-16)$. At a rate of 0.9 it grows to 1 in $ln(5 times 10^15) /
0.9 approx 40$ time units. So past $t = 40$ neither trajectory can be
reproduced. Compare what chaos does not touch: the shape of the attractor, its
averages, the exponent.

- No bug is needed: a difference in the last bit is enough.
- It takes about 40 time units to reach the size of the answer.
- Compare averages or the attractor, not single trajectories.

</details>

```exercise
lorenz-rhs
divergence
```

## Summary

- The Lorenz system is three equations with no random part, and it is chaotic.
- Two nearby starts part exponentially, at the Lyapunov exponent, about 0.9
  here.
- The prediction horizon grows only as the logarithm of the precision.
- The long-time behaviour of a single run is not reproducible. Its statistics
  are.

To go further on your own:

- Plot $z$ against $x$ for a long run and look at the two lobes.
- Change $rho$ to 14 and to 100. When does the motion stop being chaotic?
