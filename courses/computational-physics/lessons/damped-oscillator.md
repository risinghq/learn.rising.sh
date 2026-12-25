# Damped and anharmonic oscillators

The pendulum of the first lessons never loses energy and, for small swings, has
one fixed period. Real oscillators lose energy to friction. Many of them also
stop being linear when the swing is large. This lesson adds each effect to the
simplest oscillator and shows what it changes. The next lesson pushes the
oscillator from outside.

You need RK4 from its lesson.

## Friction sets how fast it dies

A mass on a spring with friction obeys

$$
dot.double(x) + 2 gamma dot(x) + x = 0
$$

The units are chosen so the spring frequency is 1. The number $gamma$ sets the
friction. Three cases come out of the algebra:

- $gamma < 1$, underdamped: the mass swings, and the swing shrinks like
  $e^(-gamma t)$.
- $gamma = 1$, critical: no swing. The solution is $(1 + t) e^(-t)$.
- $gamma > 1$, overdamped: no swing, and a slow creep back to zero.

We start the mass at $x = 1$ at rest and count the time after which $|x|$ stays
below $0.01$.

### Before you run it, guess

Which friction brings the mass to rest fastest?

1. Critical damping, $gamma = 1$.
2. A little less than critical.
3. The more friction, the faster.

<details data-answer="2">
<summary>Result</summary>

The second. Critical damping is the fastest way to reach zero without crossing
it. But we only need to get inside a band of width $0.01$. A slightly
underdamped mass crosses zero once, and that gets it into the band sooner:
$gamma = 0.9$ settles at $t = 5.1$, critical damping at $6.6$. The third guess
is the one engineers get wrong. More friction than critical makes the creep
slower, and $gamma = 2$ takes $17.5$.

</details>

```python playground
import math


def rk4_step(f, t, y, dt):
    def add(a, k, h):
        return [p + h * q for p, q in zip(a, k)]

    k1 = f(t, y)
    k2 = f(t + dt / 2, add(y, k1, dt / 2))
    k3 = f(t + dt / 2, add(y, k2, dt / 2))
    k4 = f(t + dt, add(y, k3, dt))
    return [p + dt / 6 * (a + 2 * b + 2 * c + d) for p, a, b, c, d in zip(y, k1, k2, k3, k4)]


def damped(gamma):
    return lambda t, y: [y[1], -y[0] - 2 * gamma * y[1]]


def settling_time(gamma, tol=0.01, dt=0.01):
    t, y = 0.0, [1.0, 0.0]
    last_outside = 0.0
    while t < 40:
        y = rk4_step(damped(gamma), t, y, dt)
        t += dt
        if abs(y[0]) > tol:
            last_outside = t
    return last_outside


for gamma in (0.1, 0.5, 0.7, 0.9, 1.0, 1.1, 2.0):
    print(f"gamma {gamma:3.1f}  settles at t = {settling_time(gamma):5.2f}")

t = 3.0
y = [1.0, 0.0]
for _ in range(300):
    y = rk4_step(damped(1.0), 0.0, y, 0.01)
print(f"critical: RK4 {y[0]:.6f}, exact (1+t)e^-t {(1 + t) * math.exp(-t):.6f}")
```

```text
gamma 0.1  settles at t = 39.04
gamma 0.5  settles at t =  8.78
gamma 0.7  settles at t =  6.57
gamma 0.9  settles at t =  5.12
gamma 1.0  settles at t =  6.63
gamma 1.1  settles at t =  8.00
gamma 2.0  settles at t = 17.46
critical: RK4 0.199148, exact (1+t)e^-t 0.199148
```

**Calculate.** For $gamma = 2$, try $x = e^(-s t)$ in the equation. Two rates
$s$ come out. Which value sets the slow creep in the last row?

<details data-kind="number" data-answer="0.268" data-rel=".02">
<summary>Answer</summary>

$s^2 - 4 s + 1 = 0$ gives $s = 2 plus.minus sqrt(3)$, so 3.73 and 0.268. The
fast part dies at once and the slow one is left: $ln(100) / 0.268 approx 17$,
close to the 17.46 of the table. More friction makes the slow rate slower still,
which is why a stiffer shock absorber does not give a better ride.

</details>

## A spring that stiffens

A real spring is only linear for small stretches. Add a cubic term to the force:

$$
dot.double(x) = - x - epsilon x^3
$$

With $epsilon > 0$ the spring gets stiffer when it is stretched: a hard spring.
With $epsilon < 0$ it gets softer. A pendulum is a soft spring, since $sin x$ is
smaller than $x$. This is the Duffing oscillator.

To measure the period, record the times at which $x$ crosses zero going up. The
sample just before and the sample just after the crossing give the crossing time
by linear interpolation. The gap between neighbouring crossings is the period.

```exercise
zero-crossing-period
```

Now the period against the amplitude, for a hard and for a soft spring:

### Before you run it, guess

Which way does the period move when the swing grows?

1. The period does not change: a swing is a swing.
2. A hard spring has a shorter period, a soft spring a longer one.
3. A hard spring has a longer period, a soft spring a shorter one.

<details data-answer="2">
<summary>Result</summary>

The second. A stiffer spring pulls back harder, so the mass returns sooner. At
amplitude $1.5$ the hard spring swings in $4.65$ instead of $6.28$, and the soft
spring takes $7.76$. This is the pendulum's own behaviour: its period grows with
the swing, as the pendulum lesson showed. A linear oscillator is the only one
whose period does not depend on its amplitude. That is the property we lose.

</details>

```python playground
import math


def rk4_step(f, t, y, dt):
    def add(a, k, h):
        return [p + h * q for p, q in zip(a, k)]

    k1 = f(t, y)
    k2 = f(t + dt / 2, add(y, k1, dt / 2))
    k3 = f(t + dt / 2, add(y, k2, dt / 2))
    k4 = f(t + dt, add(y, k3, dt))
    return [p + dt / 6 * (a + 2 * b + 2 * c + d) for p, a, b, c, d in zip(y, k1, k2, k3, k4)]


def period(amplitude, epsilon, dt=0.002):
    f = lambda t, y: [y[1], -y[0] - epsilon * y[0] ** 3]
    t, y = 0.0, [amplitude, 0.0]
    crossings = []
    while len(crossings) < 3:
        new = rk4_step(f, t, y, dt)
        if y[0] < 0 <= new[0]:
            crossings.append(t + dt * (-y[0]) / (new[0] - y[0]))
        t, y = t + dt, new
    return crossings[2] - crossings[1]


print("amplitude  hard spring  soft spring")
for a in (0.1, 0.5, 1.0, 1.5):
    print(f"{a:9.1f}  {period(a, 0.5):11.4f}  {period(a, -0.2):11.4f}")
print(f"small oscillation 2 pi = {2 * math.pi:.4f}")
```

```text
amplitude  hard spring  soft spring
      0.1       6.2714       6.2879
      0.5       6.0088       6.4046
      1.0       5.3667       6.8195
      1.5       4.6478       7.7619
small oscillation 2 pi = 6.2832
```

## What the tables show

- Friction has a best value. Too little and the swing lasts. Too much and the
  creep lasts.
- The best friction for reaching a band is a little below critical.
- With a nonlinear force, the period depends on the amplitude. The frequency is
  no longer a property of the oscillator alone.

The last point matters for the next lesson. A resonance needs a fixed frequency
to match, and an anharmonic oscillator does not have one.

**Think.** A pendulum clock keeps good time as its swing decays slowly. The
clock's swing is small. Why does a clock maker care about this?

<details data-kind="written" data-id="clock-swing">
<summary>Answer</summary>

For a small swing the period of a pendulum grows by about $theta_0^2 slash 16$
of its value. A swing of $0.1$ rad gives 0.06%, and when the swing decays to
half, the period changes by only 0.05%. A swing of $1$ rad would shift the
period by 6% and the clock would run at a different speed as the swing died.
Small swings keep the period constant.

- The period of a pendulum depends on its amplitude.
- For a small swing the shift is about $theta_0^2 slash 16$.
- A small swing keeps the period constant while the swing decays.

</details>

## Summary

- Friction enters as $2 gamma dot(x)$. $gamma = 1$ is critical damping.
- The fastest way into a band is slightly underdamped. The fastest way to zero
  without crossing is critical.
- A cubic term makes the period depend on the amplitude: shorter for a hard
  spring, longer for a soft one.
- A zero-crossing detector with linear interpolation measures a period without
  fitting.

To go further on your own:

- Add a constant push to the Duffing oscillator and watch the equilibrium move.
- Measure the period of the real pendulum, $sin x$ in place of $x$, and compare
  it with the soft spring at the same amplitude.
