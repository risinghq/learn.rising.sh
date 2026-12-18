# A section through a flow

The driven pendulum had a natural place to take a snapshot: once per push. A
system with no push has no such clock. This lesson finds a surface in the state
space instead, and records the orbit each time it crosses.

You need RK4 and the energy checks from the first unit, and the Poincaré section
from the driven pendulum.

## Two stars' worth of motion

In 1964 Michel Hénon and Carl Heiles studied a star moving in the plane of a
galaxy, with one force pulling it to the centre and a second term that bends the
potential into a triangle:

$$
V(x, y) = 1/2 (x^2 + y^2) + x^2 y - y^3 / 3
$$

The equations of motion follow from $dot.double(x) = - partial V / partial x$
and the same for $y$:

$$
dot.double(x) = - x - 2 x y wide dot.double(y) = - y - x^2 + y^2
$$

The state has four numbers: $x$, $y$, $p_x = dot(x)$ and $p_y = dot(y)$. No push
and no friction act, so the energy

$$
E = 1/2 (p_x^2 + p_y^2) + V(x, y)
$$

stays fixed. For $E < 1/6$ the orbit cannot leave the triangle, since the
potential is a bowl with a lip at $E = 1/6$. Within the bowl the orbit has three
tools of regularity to lose, and the section shows which it keeps.

## Why a section

The orbit lives in four dimensions. Energy is fixed, so it moves on a
three-dimensional surface. We cut that surface with the plane $x = 0$ and keep
only the crossings with $p_x > 0$. A crossing is fixed by $(y, p_y)$, since
$p_x$ follows from the energy. Each orbit becomes a set of points in a plane.

- A regular orbit winds around a torus. Its crossings land on a closed curve.
- A chaotic orbit has no torus to stay on. Its crossings spread over an area.

The first check is to see how the crossings look in time. The code below runs
the orbit at $E = 1/8$ from $y = 0.1$ and counts the times $x$ goes from
negative to positive.

```python playground
from math import sqrt


def rhs(s):
    x, y, px, py = s
    return [px, py, -x - 2 * x * y, -y - x * x + y * y]


def shifted(s, k, h):
    return [a + h * b for a, b in zip(s, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, dt / 2))
    k3 = rhs(shifted(s, k2, dt / 2))
    k4 = rhs(shifted(s, k3, dt))
    return [
        a + dt / 6 * (b + 2 * c + 2 * d + e)
        for a, b, c, d, e in zip(s, k1, k2, k3, k4)
    ]


def energy(s):
    x, y, px, py = s
    return 0.5 * (px * px + py * py + x * x + y * y) + x * x * y - y**3 / 3


def start(E, y, py):
    px2 = 2 * E - py * py - y * y + 2 * y**3 / 3
    return [0.0, y, sqrt(px2), py]


s = start(1 / 8, 0.1, 0.0)
e0 = energy(s)
worst = 0.0
crossings = []
for step in range(20000):
    t = rk4(s, 0.01)
    worst = max(worst, abs(energy(t) - e0))
    if s[0] < 0 <= t[0]:
        crossings.append(round(step * 0.01, 2))
    s = t
print("largest energy error:", f"{worst:.0e}")
print("crossings in 200 time units:", len(crossings))
print("first crossing times:", crossings[:5])
```

```text
largest energy error: 1e-10
crossings in 200 time units: 32
first crossing times: [6.3, 12.36, 18.62, 24.85, 31.2]
```

The energy stays fixed to $10^(-10)$, so the integration is trustworthy. About
one crossing every $6.3$ time units is the period of the $x$ swing.

## Placing the crossing

The orbit does not hit $x = 0$ at a step. The step before has $x < 0$ and the
step after has $x >= 0$. We take the fraction of the step that reaches zero,

$$
f = (- x_0) / (x_1 - x_0)
$$

and apply it to $y$ and $p_y$, as the zero-crossing lesson did to the time. The
error is of order $Delta t^2$ times a curvature, which is far smaller than the
size of a cell in our tables.

```exercise
section-crossings
```

## Same energy, two fates

We now collect 500 crossings for a few starts. To count how much of the plane an
orbit uses, we cut the $(y, p_y)$ plane into squares of side $0.05$ and count
the squares that hold a point. A curve touches few squares. An area touches
many.

```python playground
from math import sqrt


def rhs(s):
    x, y, px, py = s
    return [px, py, -x - 2 * x * y, -y - x * x + y * y]


def shifted(s, k, h):
    return [a + h * b for a, b in zip(s, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, dt / 2))
    k3 = rhs(shifted(s, k2, dt / 2))
    k4 = rhs(shifted(s, k3, dt))
    return [
        a + dt / 6 * (b + 2 * c + 2 * d + e)
        for a, b, c, d, e in zip(s, k1, k2, k3, k4)
    ]


def energy(s):
    x, y, px, py = s
    return 0.5 * (px * px + py * py + x * x + y * y) + x * x * y - y**3 / 3


def start(E, y, py):
    px2 = 2 * E - py * py - y * y + 2 * y**3 / 3
    return [0.0, y, sqrt(px2), py]


def section(E, y, py, n, dt=0.02):
    s = start(E, y, py)
    pts = []
    while len(pts) < n:
        t = rk4(s, dt)
        if s[0] < 0 <= t[0]:
            f = -s[0] / (t[0] - s[0])
            pts.append((s[1] + f * (t[1] - s[1]), s[3] + f * (t[3] - s[3])))
        s = t
    return pts


def cells(pts, size=0.05):
    return len({(int(y // size), int(p // size)) for y, p in pts})


for label, E, y in [
    ("E = 1/12, y = 0.1 ", 1 / 12, 0.1),
    ("E = 1/8,  y = 0.1 ", 1 / 8, 0.1),
    ("E = 1/8,  y = -0.1", 1 / 8, -0.1),
    ("E = 1/6,  y = -0.1", 1 / 6, -0.1),
]:
    print(label, "cells:", cells(section(E, y, 0.0, 500)))
```

```text
E = 1/12, y = 0.1  cells: 16
E = 1/8,  y = 0.1  cells: 21
E = 1/8,  y = -0.1 cells: 166
E = 1/6,  y = -0.1 cells: 305
```

### Before you run it, guess

The first two rows share a bowl and nearly share a start. The third row has the
same energy as the second and a start only $0.2$ away in $y$. How different are
their counts?

1. About the same, since the energy is the same.
2. The third is a bit larger, maybe $30$ against $21$.
3. The third is several times larger.

<details>
<summary>Result</summary>

The third. At $E = 1/8$ the start at $y = 0.1$ sits on a torus: its $500$
crossings fall on a closed curve and touch only $21$ squares. The start at $y =
-0.1$ is in the chaotic sea, and its crossings fill $166$ squares. The energy
cannot tell them apart. At $E = 1/12$ almost every start is regular, and at $E =
1/6$ almost every start is chaotic. In between, the plane holds both, islands of
order in a sea of chaos.

</details>

## What the tables show

- A section turns a flow into a map: each crossing gives the next one. The
  section of an autonomous system needs no clock.
- Order and chaos can share an energy. The start decides which one an orbit
  lives in. This is why the number of conserved quantities, not the energy,
  makes a system regular.
- The count of occupied squares measures how much area an orbit fills. Box
  counting gets a proper lesson of its own a few lessons on.

Next, we measure how fast neighbouring orbits part, without drawing anything.
