# Integrating a planet: the Kepler orbit

A planet's orbit has two quantities that do not change: the energy and the
angular momentum. A simulation should keep them too, so they test your code even
when you do not know the orbit.

You need the leapfrog method and to know what position and velocity vectors are.

## The gravity of a Sun

A planet of negligible mass goes around the Sun. In units where $G M = 1$, the
acceleration points at the Sun and equals one over the distance squared:

$$
arrow(a) = - (arrow(r))/(r^3)
$$

The energy adds the kinetic and the potential parts. The angular momentum mixes
position and velocity:

$$
E = inline(1/2) v^2 - 1/r wide L = x thin v_y - y thin v_x
$$

Neither changes during the motion. At distance 1, the circular orbit has speed 1
and period $2 pi$.

### Before you integrate, guess

You launch the planet from distance 1 with speed 0.8, perpendicular to the
direction of the Sun. That is less than the circular speed. Which orbit does it
follow?

1. A slightly smaller circle.
2. An ellipse; the starting point is the farthest from the Sun.
3. An ellipse; the starting point is the closest to the Sun.
4. A spiral that falls into the Sun.

<details data-answer="2">
<summary>Result</summary>

The second. The planet is too slow to hold the circle, falls toward the Sun,
gains speed, swings around and comes back to the starting point. The Sun sits at
a focus of the ellipse, not at its centre.

</details>

## The leapfrog loop

```python playground
import math


def acceleration(x, y):
    r3 = (x * x + y * y) ** 1.5
    return -x / r3, -y / r3


def energy(x, y, vx, vy):
    return 0.5 * (vx * vx + vy * vy) - 1 / math.hypot(x, y)


x, y, vx, vy = 1.0, 0.0, 0.0, 0.8
dt, steps = 0.01, 1200
E0, L0 = energy(x, y, vx, vy), x * vy - y * vx
ax, ay = acceleration(x, y)
for _ in range(steps):
    vx += 0.5 * dt * ax
    vy += 0.5 * dt * ay
    x += dt * vx
    y += dt * vy
    ax, ay = acceleration(x, y)
    vx += 0.5 * dt * ax
    vy += 0.5 * dt * ay
print(f"energy error: {energy(x, y, vx, vy) - E0:.1e}")
print(f"angular momentum kept: {abs(x * vy - y * vx - L0) < 1e-12}")
```

```text
energy error: 4.8e-09
angular momentum kept: True
```

Now the same with Euler, with the same step and the same number of steps. Add
this at the end:

```python
x, y, vx, vy = 1.0, 0.0, 0.0, 0.8
for _ in range(steps):
    ax, ay = acceleration(x, y)
    x, y, vx, vy = x + dt * vx, y + dt * vy, vx + dt * ax, vy + dt * ay
print(f"energy error: {energy(x, y, vx, vy) - E0:.2f}")
print(f"angular momentum error: {x * vy - y * vx - L0:.2f}")
```

```text
energy error: 0.26
angular momentum error: 0.16
```

The angular momentum was 0.8 and has grown by 20%.

## Move it

The slider changes the starting speed $v_0$. Both curves use the same step, for
the same time.

```figure
orbit
```

With leapfrog the laps fall on top of each other. With Euler the planet gains
energy, moves a little farther out on every lap, and the ellipse opens up.

## Why leapfrog keeps L

**Think.** Leapfrog's error in $L$ is not small: it is zero, up to rounding.
Why? Look at what changes in each sub-step.

<details data-kind="written" data-id="l-zero">
<summary>Answer</summary>

The angular momentum is $arrow(r) times arrow(v)$. The kick adds to $arrow(v)$ a
vector parallel to $arrow(r)$, so $arrow(r) times Delta arrow(v) = 0$. The drift
adds to $arrow(r)$ a vector parallel to $arrow(v)$, so $Delta arrow(r) times
arrow(v) = 0$. Euler changes both at once with old values and leaves a term
$Delta t^2 thin arrow(v) times arrow(a) != 0$.

- The kick changes $arrow(v)$ along $arrow(r)$, so it adds no angular momentum.
- The drift changes $arrow(r)$ along $arrow(v)$, so it adds none either.
- Euler changes both at once and leaves a term of order $Delta t^2$.

</details>

**Think.** You mistype the acceleration and divide by $r^2$ instead of $r^3$.
The run still keeps $L$ to the last digits. What has that test proved, and which
test finds the mistake?

<details data-kind="written" data-id="what-l-checks">
<summary>Answer</summary>

It proved only that the force points at the Sun. The argument above never used
the size of the force, so $L$ is blind to it. The energy is not: with the
mistake, $E$ moves by 0.10 on every lap, against 0.0001 with the right force.
Check every conserved quantity you have, since each one is blind to something.

- $L$ stays constant for any force along $arrow(r)$, whatever its size.
- So a constant $L$ says nothing about the strength of the force.
- The energy finds the mistake.

</details>

## The third law

The period depends only on the ellipse's semi-major axis $a$:

$$
T = 2 pi thin a^(3 / 2) wide a = 1/(2 - v_0^2)
$$

**Calculate.** With $v_0 = 0.8$, how long does one lap take?

<details data-kind="number" data-answer="3.96" data-rel=".01">
<summary>Answer</summary>

$a = 1 / ( 2 - 0.64 ) = 0.7353$ and $T = 2 pi thin a^(3 / 2) = 3.96$. With
$Delta t = 0.01$ that is 396 steps.

</details>

```exercise
orbit
```

## Summary

- A planet's energy and angular momentum do not change.
- Leapfrog keeps the angular momentum exactly and the energy within a bounded
  error.
- Euler makes both grow, and the orbit spirals open.
- The period comes from the third law: $T = 2 pi thin a^(3 / 2)$.

To go further on your own:

- Launch the planet with speed 1.2 and draw the orbit. Where is the starting
  point now relative to the Sun?
- Try speed $sqrt(2)$, the escape speed. What happens to the energy and to the
  shape of the orbit?
