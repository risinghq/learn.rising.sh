# Driven oscillator and resonance

A child on a swing does not need a big push. Small pushes at the right rhythm
add up. This lesson drives an oscillator with a force, measures how far it
swings at each rhythm, and finds where a small force does the most.

You need RK4 from its lesson. The oscillator is the one from the first lesson,
with two additions.

## The system

The mass sits on a spring with friction, and an outside force pushes it back and
forth:

$$
dot.double(x) = - x - b thin dot(x) + cos ( omega t )
$$

The first term is the spring, with natural frequency 1. The second is friction,
which takes energy out and grows with the speed. The last is the drive: a force
of size 1 that completes $omega / (2 pi)$ cycles per unit time.

The system has two parts. The mass first moves in its own rhythm, which friction
kills. What is left is a motion at the drive's rhythm, $omega$.

```python playground
import math


def rk4_step(f, t, y, dt):
    def shifted(y, k, h):
        return [a + h * b for a, b in zip(y, k)]

    k1 = f(t, y)
    k2 = f(t + dt / 2, shifted(y, k1, dt / 2))
    k3 = f(t + dt / 2, shifted(y, k2, dt / 2))
    k4 = f(t + dt, shifted(y, k3, dt))
    return [a + dt / 6 * (p + 2 * q + 2 * r + s) for a, p, q, r, s in zip(y, k1, k2, k3, k4)]


def driven(w, b):
    def f(t, y):
        x, v = y
        return [v, -x - b * v + math.cos(w * t)]

    return f


def run(w, b, t_end, dt=0.01):
    f = driven(w, b)
    t, y = 0.0, [0.0, 0.0]
    times, xs = [0.0], [0.0]
    for _ in range(round(t_end / dt)):
        y = rk4_step(f, t, y, dt)
        t += dt
        times.append(t)
        xs.append(y[0])
    return times, xs


def peak(times, xs, start, end):
    return max(abs(x) for t, x in zip(times, xs) if start <= t < end)


times, xs = run(1.0, 0.2, 80)
for start in range(0, 80, 10):
    print(f"t = {start:2d} to {start + 10:2d}: peak |x| = {peak(times, xs, start, start + 10):.2f}")
```

```text
t =  0 to 10: peak |x| = 2.71
t = 10 to 20: peak |x| = 4.11
t = 20 to 30: peak |x| = 4.75
t = 30 to 40: peak |x| = 4.90
t = 40 to 50: peak |x| = 4.96
t = 50 to 60: peak |x| = 4.99
t = 60 to 70: peak |x| = 4.99
t = 70 to 80: peak |x| = 5.00
```

The mass starts at rest, so the swing starts small. It grows for about 40 time
units and then stops at 5. The force never exceeds 1.

### Before you run it, guess

The swing reached 5 with a force of 1 when $omega = 1$. You change the drive to
$omega = 2$, twice as fast, and wait for the swing to settle. How far does the
mass swing?

1. 5 again: the force is the same.
2. About 2.5.
3. About 1.
4. Less than 0.5.

<details data-answer="4">
<summary>Result</summary>

The fourth. It settles at 0.33. The drive reverses before the mass has time to
go anywhere. The next section shows why 5 and 0.33 differ by a factor of 15.

</details>

## The amplitude at each rhythm

After the start dies away, the mass moves as $x ( t ) = A cos ( omega t - phi )$
at the drive's rhythm. Put that into the equation and match the terms in $cos (
omega t )$ and $sin ( omega t )$. The result is the size of the swing:

$$
A ( omega ) = 1 / sqrt(( 1 - omega^2 )^2 + ( b omega )^2)
$$

The spring contributes $1 - omega^2$ and the friction contributes $b omega$.
Near $omega = 1$ the spring term vanishes, and only friction limits the swing:
$A approx 1 / b$. With $b = 0.2$ that is 5, what the run printed.

Check the formula against RK4. For each $omega$, run long enough to leave the
start behind and take the largest $| x |$ over the last 50 time units.

```python playground
import math


def swing(w, b, start, end, dt=0.01):
    def acc(t, x, v):
        return -x - b * v + math.cos(w * t)

    t, x, v, peak = 0.0, 0.0, 0.0, 0.0
    for _ in range(round(end / dt)):
        k1x, k1v = v, acc(t, x, v)
        k2x, k2v = v + dt / 2 * k1v, acc(t + dt / 2, x + dt / 2 * k1x, v + dt / 2 * k1v)
        k3x, k3v = v + dt / 2 * k2v, acc(t + dt / 2, x + dt / 2 * k2x, v + dt / 2 * k2v)
        k4x, k4v = v + dt * k3v, acc(t + dt, x + dt * k3x, v + dt * k3v)
        x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        t += dt
        if t > start:
            peak = max(peak, abs(x))
    return peak


print("  w    measured  formula")
for w in (0.2, 0.5, 0.8, 0.9, 1.0, 1.1, 1.2, 1.5, 2.0):
    got = swing(w, 0.2, 200, 250)
    exact = 1 / math.sqrt((1 - w * w) ** 2 + (0.2 * w) ** 2)
    print(f"{w:4.1f}  {got:8.3f}  {exact:7.3f}")
```

```text
  w    measured  formula
 0.2     1.041    1.041
 0.5     1.322    1.322
 0.8     2.538    2.538
 0.9     3.821    3.821
 1.0     5.000    5.000
 1.1     3.288    3.288
 1.2     1.995    1.995
 1.5     0.778    0.778
 2.0     0.330    0.330
```

The two columns agree to the third digit. The curve is flat far from 1, climbs
to a peak and falls. Far above the peak, the drive reverses too fast to move the
mass, and $A approx 1 / omega^2$.

## Move it

The slider sets $omega$. The left plot shows $x ( t )$ for 120 time units. The
right plot shows the formula and a dot at the measured swing. Try $omega$ near
1, then change the friction.

```figure
resonance
```

At $omega = 1$ the push always arrives when the mass moves in the direction of
the push. Away from 1 the push and the mass go out of step, and the swing trades
energy back and forth instead of collecting it. You can see this as beats in the
time plot.

**Calculate.** The peak is at $omega = sqrt(1 - b^2 / 2)$. Is it exactly at the
natural frequency?

<details data-kind="written" data-id="peak-vs-natural">
<summary>Answer</summary>

No. For $b = 0.2$ it is $0.990$, a little below 1. Friction pulls the peak down.
For the small $b$ in a clock or a string this is below any measurement, so
people say the peak is at the natural frequency.

- No, the peak sits below the natural frequency.
- For $b = 0.2$ it is at $0.990$.
- For small $b$ the shift is too small to measure, so it is called the natural
  frequency.

</details>

## Friction sets the height and the width

Two numbers describe the peak. The height is $1 / b$: half the friction gives
twice the swing. The width is about $b$: half the friction gives a peak half as
wide. A narrow, tall peak is what makes a radio tuner pick one station.
Physicists write the ratio of the frequency to the width as the quality factor
$Q = 1 / b$.

The same $b$ also sets how long the start lasts. The gap to the final swing
shrinks by a factor of $e$ every $2 / b$ time units, 10 for $b = 0.2$. The first
run agrees: from $t = 40$ to 50 the peak is 4.96, 0.04 short of 5.

### Without friction

With $b = 0$ the peak height $1 / b$ is infinite. What does the simulation do?

```python playground
import math


def swing(w, b, start, end, dt=0.01):
    def acc(t, x, v):
        return -x - b * v + math.cos(w * t)

    t, x, v, peak = 0.0, 0.0, 0.0, 0.0
    for _ in range(round(end / dt)):
        k1x, k1v = v, acc(t, x, v)
        k2x, k2v = v + dt / 2 * k1v, acc(t + dt / 2, x + dt / 2 * k1x, v + dt / 2 * k1v)
        k3x, k3v = v + dt / 2 * k2v, acc(t + dt / 2, x + dt / 2 * k2x, v + dt / 2 * k2v)
        k4x, k4v = v + dt * k3v, acc(t + dt, x + dt * k3x, v + dt * k3v)
        x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        t += dt
        if t > start:
            peak = max(peak, abs(x))
    return peak


print(f"no damping: peak |x| between t = 40 and 50 is {swing(1.0, 0.0, 40, 50):.1f}")
```

```text
no damping: peak |x| between t = 40 and 50 is 24.4
```

The swing never settles. The envelope of the swing grows as $t / 2$, a straight
line, and never levels off. A bridge or a glass is not at risk from an infinite
swing: before it gets that large, the spring stops being linear and the glass
breaks. The model only fits while the swing is small.

```exercise
steady-amplitude
ring-down
```

## To think about

- A soldier's march sets up a bridge in step with its natural frequency. How
  would you choose the marching rhythm to be safe, using the formula?
- The measured and formula columns agree. If they did not, which of the two
  would you doubt first, and what would you change in the simulation to decide?

## Summary

- A driven, damped oscillator settles into a motion at the drive's frequency
  with the size $A ( omega ) = 1 / sqrt(( 1 - omega^2 )^2 + ( b omega )^2)$.
- The peak is near the natural frequency, with height $1 / b$ and width about
  $b$.
- The start fades by a factor of $e$ every $2 / b$ time units.
- Without friction the swing grows without bound, a sign the linear model has
  stopped being true.

To go further on your own:

- Replace the spring force with $- x - x^3$ and sweep $omega$ up and down. Look
  at where the peak bends.
- Measure the width of the peak from the simulation as the span of $omega$ where
  $A$ is above $1 / ( b sqrt(2) )$ and check that it is about $b$.
