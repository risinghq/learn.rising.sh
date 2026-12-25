# Burgers' equation: shocks

Advection carries a shape without changing it. Burgers' equation lets the speed
depend on the height, so tall parts catch up with short ones. A smooth wave
steepens until it breaks into a shock. This lesson finds the shock's speed and
shows which way of writing the scheme gets it right.

You need the advection lesson.

## Fast things catch slow things

Burgers' equation is advection where each point moves at its own value:

$$
(partial u) / (partial t) + u (partial u) / (partial x) = 0
$$

Where $u$ is large, the wave moves fast. A tall part behind a short part catches
it, and the profile becomes a cliff. At the cliff $u$ jumps from one value to
another. That jump is a shock. The derivative is infinite there, so the equation
as written has no meaning at the shock.

The same equation has a second form that does:

$$
(partial u) / (partial t) + (partial) / (partial x) ((u^2) / 2) = 0
$$

This says that $u$ is conserved, and that its flux is $f = u^2 / 2$. The total
$integral u d x$ changes only through the ends. A shock must respect that rule.

```exercise
burgers-flux
```

## The speed of a shock

Let $u_L$ be the value on the left of the jump and $u_R$ the value on the right.
The jump moves so that the total stays right. In a time $Delta t$ it sweeps a
length $s Delta t$, and the total changes by $(u_L - u_R) s Delta t$. The flux
carries $f_L - f_R$ in through the ends. Setting them equal gives:

$$
s = (f_L - f_R) / (u_L - u_R) = (u_L + u_R) / 2
$$

This is the Rankine-Hugoniot condition. The shock moves at the mean of the two
values.

### Before you run it, guess

We start with $u = 1$ on the left and $u = 0$ on the right, with the jump at
$x = 1$. After a time of 1, the shock should be at $x = 1.5$. We advance two
schemes. One writes the update as $u (u_j - u_(j-1))$, the form in the equation.
The other writes it as a difference of fluxes. Which one finds the shock?

1. Both find it. They are the same equation.
2. Only the flux form finds it.
3. Only the $u u_x$ form finds it.

<details data-answer="2">
<summary>Result</summary>

Option 2. The $u u_x$ form leaves the shock where it started. At the jump, the
cell on the right has $u = 0$, so the update $u (u_j - u_(j-1))$ is zero there
and nothing moves. The flux form puts the shock at 1.51, within a cell of the
exact 1.5, and its total is 1.500: the total rose by exactly the flux that
entered.

</details>

```python playground
import numpy as np

N, L = 400, 4.0
dx = L / N
dt = 0.5 * dx
steps = 200
x = (np.arange(N) + 0.5) * dx


def shock_position(u):
    return x[np.argmax(u < 0.5)]


def run(update):
    u = np.where(x < 1.0, 1.0, 0.0)
    for _ in range(steps):
        u = update(u)
    return u


def advective(u):
    new = u.copy()
    new[1:] = u[1:] - dt / dx * u[1:] * (u[1:] - u[:-1])
    return new


def conservative(u):
    flux = 0.5 * u**2
    new = u.copy()
    new[1:] = u[1:] - dt / dx * (flux[1:] - flux[:-1])
    return new


time = steps * dt
print(f"time {time:.2f}  exact shock position {1.0 + 0.5 * time:.2f}")
for name, update in (("u u_x form", advective), ("flux form", conservative)):
    u = run(update)
    print(f"{name:11s} shock at {shock_position(u):.2f}  total {u.sum() * dx:.3f}")
```

```text
time 1.00  exact shock position 1.50
u u_x form  shock at 1.01  total 1.000
flux form   shock at 1.51  total 1.500
```

Two forms that agree for smooth $u$ disagree at a shock. A scheme must be
written in the form that conserves the quantity.

## Other jumps

The same scheme finds the speed of any jump. We test four pairs, and compare
with the mean of the two values.

```python playground
import numpy as np

N, L = 800, 8.0
dx = L / N
x = (np.arange(N) + 0.5) * dx
r = 0.4 / 2.0
dt = r * dx
steps = 500

print(f"{'left':>5} {'right':>6} {'jump speed':>11} {'(left+right)/2':>15}")
for left, right in ((1.0, 0.0), (2.0, 0.0), (2.0, 1.0), (3.0, 1.0)):
    u = np.where(x < 2.0, left, right)
    for _ in range(steps):
        f = 0.5 * u**2
        u[1:] = u[1:] - dt / dx * (f[1:] - f[:-1])
    middle = 0.5 * (left + right)
    position = x[np.argmax(u < middle)]
    speed = (position - 2.0) / (steps * dt)
    print(f"{left:5.1f} {right:6.1f} {speed:11.2f} {middle:15.2f}")
```

```text
 left  right  jump speed  (left+right)/2
  1.0    0.0        0.50            0.50
  2.0    0.0        1.00            1.00
  2.0    1.0        1.50            1.50
  3.0    1.0        2.00            2.00
```

The speed is the mean of the two values, every time. The scheme was never told
the formula. It follows from conservation.

**Calculate.** A shock has $u_L = 5$ on the left and $u_R = 1$ on the right. How
far does it move in a time of 2?

<details data-kind="number" data-answer="6">
<summary>Answer</summary>

Its speed is $(5 + 1) / 2 = 3$, so it moves a distance of 6.

</details>

## Adding viscosity

A real fluid is not a perfect cliff. Viscosity $nu$ adds a diffusion term:

$$
(partial u) / (partial t) + u (partial u) / (partial x) =
nu (partial^2 u) / (partial x^2)
$$

Diffusion and steepening balance, and the shock has a fixed width. The exact
profile is a tanh, and its 10 to 90 percent width is $8.79 nu$ when $u$ jumps
from 1 to 0. A thinner shock needs a smaller $nu$ and a finer grid.

```python playground
import numpy as np

N, L = 800, 4.0
dx = L / N
x = (np.arange(N) + 0.5) * dx


def width(u):
    left = x[np.argmax(u < 0.9)]
    right = x[np.argmax(u < 0.1)]
    return right - left


print(f"{'nu':>6} {'measured width':>15} {'predicted 8.79 nu':>18}")
for nu in (0.01, 0.02, 0.04):
    dt = min(0.2 * dx, 0.25 * dx**2 / nu)
    u = 0.5 * (1 - np.tanh((x - 1.0) / (4 * nu)))
    u = np.where(x < 0.5, 1.0, np.where(x > 3.5, 0.0, u))
    for _ in range(int(1.0 / dt)):
        flux = 0.5 * u**2
        new = u.copy()
        new[1:-1] = (
            u[1:-1]
            - dt / (2 * dx) * (flux[2:] - flux[:-2])
            + nu * dt / dx**2 * (u[2:] - 2 * u[1:-1] + u[:-2])
        )
        u = new
    print(f"{nu:6.2f} {width(u):15.3f} {8.79 * nu:18.3f}")
```

```text
    nu  measured width  predicted 8.79 nu
  0.01           0.090              0.088
  0.02           0.180              0.176
  0.04           0.350              0.352
```

Doubling $nu$ doubles the width, and the shock speed does not change. The width
is the only thing viscosity decides.

## What the tables show

- Burgers' equation steepens smooth waves into shocks.
- The flux form conserves the total, and it puts the shock at the right place.
- The $u u_x$ form does not conserve the total, and the shock stays still.
- A shock moves at $(u_L + u_R) / 2$, which the conserving scheme reproduces.
- Viscosity sets the shock's width in proportion to $nu$.
