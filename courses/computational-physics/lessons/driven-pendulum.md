# The driven pendulum

You need the RK4 method and the pendulum equation from earlier lessons. We push
a damped pendulum with a steady beat, and watch order give way to chaos as the
push grows.

## The equation

A pendulum with friction and a periodic push obeys

$$ dot.double(theta) = -sin theta - alpha dot(theta) + f cos(omega t) $$

The first term is gravity, with the natural frequency set to 1. The second is
friction with strength $alpha$. The third is the push, with strength $f$ and
angular frequency $omega$. We use $alpha = 0.2$ and $omega = 0.666$, the values
in Landau, Páez and Bordeianu.

With $f = 0$ the swing dies away. A small $f$ gives a swing that follows the
push. Nothing so far hints at chaos, yet three first-order equations are enough
for it. The equation has three variables: $theta$, $dot(theta)$ and the time
$t$, which enters through the push.

## A snapshot once per push

A long path in $(theta, dot(theta))$ crosses itself and is hard to read. The
Poincaré section keeps one point per push, taken at $t = 2 pi n / omega$.

- A swing that follows the push exactly lands on one point each time.
- A swing that repeats every second push lands on two points, in turn.
- A chaotic swing never repeats, so the points scatter and trace a curve with
  fine layers.

We step with RK4 at 200 steps per push period and drop the first 60 periods, so
the start dies away. Then we keep 40 points. We wrap $theta$ into $[-pi, pi)$,
since a full turn is the same position.

```python playground
from math import cos, pi, sin

ALPHA = 0.2
DRIVE = 0.666


def accel(f, t, theta, omega):
    return -sin(theta) - ALPHA * omega + f * cos(DRIVE * t)


def rk4(f, t, theta, omega, dt):
    k1t, k1w = omega, accel(f, t, theta, omega)
    k2t, k2w = (
        omega + dt / 2 * k1w,
        accel(f, t + dt / 2, theta + dt / 2 * k1t, omega + dt / 2 * k1w),
    )
    k3t, k3w = (
        omega + dt / 2 * k2w,
        accel(f, t + dt / 2, theta + dt / 2 * k2t, omega + dt / 2 * k2w),
    )
    k4t, k4w = omega + dt * k3w, accel(f, t + dt, theta + dt * k3t, omega + dt * k3w)
    return (
        theta + dt / 6 * (k1t + 2 * k2t + 2 * k3t + k4t),
        omega + dt / 6 * (k1w + 2 * k2w + 2 * k3w + k4w),
    )


def section(f, skip=60, count=40, per=200):
    period = 2 * pi / DRIVE
    dt = period / per
    t, theta, omega = 0.0, 0.2, 0.0
    points = []
    for n in range(skip + count):
        for _ in range(per):
            theta, omega = rk4(f, t, theta, omega, dt)
            t += dt
        if n >= skip:
            wrapped = (theta + pi) % (2 * pi) - pi
            points.append((wrapped, omega))
    return points


for f in (0.1, 0.5, 0.9, 1.2):
    seen = {(round(a, 2), round(b, 2)) for a, b in section(f)}
    print(f, len(seen))
print([(round(a, 3), round(b, 3)) for a, b in section(0.9)[:4]])
```

```text
0.1 1
0.5 1
0.9 2
1.2 40
[(-0.824, 2.135), (-0.159, 2.209), (-0.824, 2.135), (-0.159, 2.209)]
```

Each line gives the push strength and the number of distinct points among 40. At
0.1 and 0.5 the swing sits on one point. At 0.9 it alternates between two
points: the pendulum needs two pushes to repeat. At 1.2 all 40 points differ,
and this is chaos.

The path to chaos is the one of the logistic map: one point, then two, then
points that never repeat. The pendulum doubled its period at 0.9 and was chaotic
by 1.0.

## Move it

The slider sets the push $f$. The left plot is a bifurcation diagram, made as in
the last lesson: the speed $dot(theta)$ at each push, against $f$. The right
plot is the Poincaré section for the chosen $f$.

```figure
pendulum-section
```

Slide $f$ from 0.3 up. One dot gives way to two near 0.9. At 1.2 the dots fill a
curve in the right plot. A scatter of points that never repeats but stays on a
curve is the signature of a strange attractor.

**Calculate.** How long is one push period at $omega = 0.666$?

<details data-kind="number" data-answer="9.43" data-rel=".01">
<summary>Answer</summary>

$2 pi / 0.666 approx 9.43$. So the section samples the pendulum about every 9.4
time units, and the step is $9.43 / 200 approx 0.047$.

</details>

**Think.** Suppose you kept 40 points at random times instead of one per push.
What would the plot show at $f = 0.1$, where the swing follows the push?

<details data-kind="written" data-id="random-section">
<summary>Answer</summary>

A closed loop. The swing passes through every position and speed of its cycle,
and random times catch it anywhere along the way. A period-2 swing would give a
loop as well, so the count would no longer tell order from chaos. Sampling in
step with the push removes the motion you already know about, and what is left
is the pattern from one push to the next.

- The points spread along a closed loop.
- The number of points no longer tells the period.
- Sampling at the period of the push removes the push from the picture.

</details>

## Practice

```exercise
section-points
```

## Summary

- A damped pendulum with a periodic push has three variables, which is enough
  for chaos.
- The Poincaré section keeps one point per push period.
- One point means the swing follows the push. Two points mean the period
  doubled. A scatter of points that never repeats means chaos.
- The path from order to chaos looks the same in the pendulum and in the
  logistic map.

## To go further

Landau, Páez and Bordeianu study the same pendulum in their chapter on the
chaotic pendulum. They also vibrate the pivot instead of pushing the bob, which
gives a bifurcation diagram against the vibration strength.
