# The pendulum: when the period does depend on the amplitude

For small angles, a pendulum always takes the same time. For large angles it
does not. You will measure how much it changes, with the same leapfrog as in the
last lesson.

You need the leapfrog method and to know how to write a function in Python.

## The system

With the length and gravity both equal to 1, the pendulum's angle $theta$ obeys

$$
dot.double(theta) = - sin theta
$$

When $theta$ is small, $sin theta approx theta$ and you are left with the
oscillator of the last lesson, with period $T = 2 pi$ for any amplitude. The
full equation has no solution in elementary functions. You have to integrate.

### Before you measure, guess

You release the pendulum at rest from 90°. How does its period compare with $2
pi$?

1. The same.
2. About 18% shorter.
3. About 18% longer.
4. Twice as long.

<details data-answer="3">
<summary>Result</summary>

The third. Far from the vertical, $sin theta$ is smaller than $theta$: the force
that pulls the mass back is weaker than the spring's, and the trip takes longer.

</details>

## Move it

The slider changes the starting angle $theta_0$. The dashed curve is the
small-angle solution, $cos ( t )$.

```figure
pendulum
```

At 5° the two curves match. At 90° they part before the second swing. Near 180°
the curve no longer looks like a cosine: the pendulum spends a long time near
the top and crosses the bottom fast.

## Measure the period

Release the pendulum and note when it crosses the vertical. That moment is a
quarter of the period. The step almost never lands exactly on the crossing, so
you interpolate between the two points around it.

```python playground
import math


def period(theta0, dt=0.001):
    theta, omega, t = theta0, 0.0, 0.0
    while True:
        omega -= 0.5 * dt * math.sin(theta)
        new = theta + dt * omega
        omega -= 0.5 * dt * math.sin(new)
        t += dt
        if new <= 0:
            crossing = t - dt + dt * theta / (theta - new)
            return 4 * crossing
        theta = new


for degrees in (5, 30, 90, 150, 175):
    T = period(math.radians(degrees))
    print(f"{degrees:>3}°  T = {T:.4f}  T/2π = {T / (2 * math.pi):.4f}")
```

```text
  5°  T = 6.2862  T/2π = 1.0005
 30°  T = 6.3926  T/2π = 1.0174
 90°  T = 7.4163  T/2π = 1.1803
150°  T = 11.0723  T/2π = 1.7622
175°  T = 18.0809  T/2π = 2.8777
```

**Think.** What happens to the period as the amplitude approaches 180°? Does it
approach a finite value?

<details data-kind="written" data-id="period-180">
<summary>Answer</summary>

It grows without bound. At 180° the pendulum is in unstable equilibrium: the
force is $- sin pi = 0$. The closer to the top you release it, the longer it
takes to get going. The period grows like a logarithm and diverges.

- The period grows without bound; it has no finite limit.
- At 180° the force is zero: an unstable equilibrium.
- The growth is logarithmic.

</details>

## A simple correction

For moderate amplitudes, a series expansion gives

$$
T approx 2 pi lr((1 + (theta_0^2)/16))
$$

**Calculate.** By this formula, what is $T / 2 pi$ for $theta_0 = 1$ rad?

<details data-kind="number" data-answer="1.0625" data-rel=".005">
<summary>Answer</summary>

$1 + 1 / 16 = 1.0625$. The integration gives 1.0663: the correction is off by
0.4%.

</details>

```exercise
period
fix-period
```

**Calculate.** A pendulum clock is set to keep time with a swing of 5°. You make
it swing 30° instead. How many minutes does it lose in a day? Use the table.

<details data-kind="number" data-answer="24" data-rel=".04">
<summary>Answer</summary>

Each swing takes $1.0174 / 1.0005 = 1.0169$ times as long, so the clock counts
fewer of them. It loses $1440 thin (1 - 1 / 1.0169) approx 24$ minutes. An
effect of 1.7% looks harmless in a table and ruins a clock.

</details>

## Summary

- For small angles the period is $2 pi$, whatever the amplitude.
- Outside that limit it grows with the amplitude: 18% more at 90°.
- Near 180° it shoots up.
- You measure it up to the first crossing of the vertical, interpolating between
  two steps.

To go further on your own:

- Measure the period with $Delta t = 0.01$ and with $Delta t = 0.0001$ and check
  how many digits match.
- Compare the integration with the exact formula $T = 2 pi / "AGM" ( 1 , cos (
  theta_0 / 2 ) )$, where AGM is the arithmetic-geometric mean.
