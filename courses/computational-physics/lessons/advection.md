# Advection: carrying a shape along

A wave on a string needs two derivatives in time. A pulse carried by a steady
current needs one. The equation is the simplest in the course, and it is the
hardest to solve well. This lesson tries three schemes on it and watches each
fail in its own way.

You need the wave lesson and the Courant limit from it.

## One speed, one direction

The advection equation says a profile $u(x, t)$ moves right at speed $c$ without
changing shape:

$$
(partial u) / (partial t) + c (partial u) / (partial x) = 0
$$

The exact answer is $u(x, t) = u_0(x - c t)$. We use a periodic grid of $N$
points, and we take $c Delta t / Delta x$ as the Courant number $C$. A profile
that crosses the box once should come back unchanged. Any change is an error of
the scheme.

## Three ways to take the difference

All three replace $partial u / partial t$ by a forward step. They differ in how
they replace $partial u / partial x$.

- **FTCS** uses the centred difference $(u_(j+1) - u_(j-1)) / 2$.
- **Upwind** uses the difference on the side the flow comes from, $u_j -
  u_(j-1)$.
- **Lax-Wendroff** adds a second-difference term chosen to cancel the leading
  error.

```exercise
upwind
```

### Before you run it, guess

We send a smooth bump and a square pulse once around a 200-point box at $C =
0.8$. Which scheme returns the best copy of each?

1. FTCS is best, because its difference is centred.
2. Upwind is best, because it looks where the flow comes from.
3. Lax-Wendroff is best on the bump. No scheme is good on the square pulse.

<details data-answer="3">
<summary>Result</summary>

Option 3. FTCS blows up at any Courant number: every wave grows a little each
step, and the ones about four cells long grow fastest. Upwind is stable, but it
flattens the bump from 1 to 0.87. Lax-Wendroff keeps the bump to 0.998 of its
height. On the square pulse it overshoots to 1.195 and dips to -0.195, because
it cannot represent a sharp edge without ringing.

</details>

```python playground
import numpy as np

n = 200
x = np.arange(n) / n
courant = 0.8
steps = round(n / courant)


def ftcs(u, c):
    return u - c / 2 * (np.roll(u, -1) - np.roll(u, 1))


def upwind(u, c):
    return u - c * (u - np.roll(u, 1))


def lax_wendroff(u, c):
    return (
        u
        - c / 2 * (np.roll(u, -1) - np.roll(u, 1))
        + c**2 / 2 * (np.roll(u, -1) - 2 * u + np.roll(u, 1))
    )


pulses = {
    "smooth bump": np.exp(-(((x - 0.5) / 0.08) ** 2)),
    "square pulse": ((x > 0.4) & (x < 0.6)).astype(float),
}
print(f"{'pulse':13s} {'scheme':13s} {'max':>8} {'min':>8} {'rms error':>10}")
for pulse, start in pulses.items():
    for name, scheme in [("FTCS", ftcs), ("upwind", upwind), ("Lax-Wendroff", lax_wendroff)]:
        u = start.copy()
        for _ in range(steps):
            u = scheme(u, courant)
        if np.abs(u).max() > 1e6:
            print(f"{pulse:13s} {name:13s} {'blows up':>28}")
            continue
        error = np.sqrt(np.mean((u - start) ** 2))
        print(
            f"{pulse:13s} {name:13s} {u.max():>8.3f} {round(u.min(), 3) + 0.0:>8.3f} {error:>10.4f}"
        )
```

```text
pulse         scheme             max      min  rms error
smooth bump   FTCS                              blows up
smooth bump   upwind           0.873    0.000     0.0360
smooth bump   Lax-Wendroff     0.998    0.000     0.0036
square pulse  FTCS                              blows up
square pulse  upwind           0.998    0.000     0.1214
square pulse  Lax-Wendroff     1.195   -0.195     0.0974
```

## Upwind is a diffusion in disguise

Upwind never overshoots, and it loses height. A Taylor expansion shows why. The
scheme solves the advection equation plus a diffusion term:

$$
(partial u) / (partial t) + c (partial u) / (partial x) =
(c Delta x) / 2 (1 - C) (partial^2 u) / (partial x^2)
$$

The diffusion is not in the physics. The grid put it there, so it is called
numerical diffusion. A diffusion constant $D$ widens a bump's variance by $2 D
t$. We check the prediction after one revolution, for three grids.

```python playground
import numpy as np

courant = 0.8
print(f"{'points':>7} {'measured spread':>16} {'predicted':>10}")
for n in (100, 200, 400):
    x = np.arange(n) / n
    u = np.exp(-(((x - 0.5) / 0.08) ** 2))
    initial = np.sum(u * (x - 0.5) ** 2) / np.sum(u)
    for _ in range(round(n / courant)):
        u = u - courant * (u - np.roll(u, 1))
    measured = np.sum(u * (x - 0.5) ** 2) / np.sum(u)
    dx = 1 / n
    predicted = initial + 2 * (dx * (1 - courant) / 2) * 1.0
    print(f"{n:>7} {measured:>16.6f} {predicted:>10.6f}")
```

```text
 points  measured spread  predicted
    100         0.005200   0.005200
    200         0.004200   0.004200
    400         0.003700   0.003700
```

The measured spread matches the prediction to six places. Halve $Delta x$ and
the extra spread halves too. The damping is real and it falls only as fast as
the grid spacing.

**Calculate.** On a 200-point grid at $C = 0.8$, the bump's variance grows from
0.0032 to 0.0042. What would the grid need to be for the growth to fall to
0.0002?

<details data-kind="number" data-answer="1000" data-rel=".01">
<summary>Answer</summary>

The growth is $Delta x (1 - C)$ over one revolution, so it is 0.001 at 200
points and 0.0002 at 1000 points. Upwind needs five times as many points for
five times less smearing.

</details>

## Order of accuracy

Upwind is first order: its error falls in proportion to $Delta x$. Lax-Wendroff
is second order: the error falls as $Delta x^2$. We double the grid four times
and watch the error ratio.

```python playground
import numpy as np

courant = 0.8


def upwind(u, c):
    return u - c * (u - np.roll(u, 1))


def lax_wendroff(u, c):
    return (
        u
        - c / 2 * (np.roll(u, -1) - np.roll(u, 1))
        + c**2 / 2 * (np.roll(u, -1) - 2 * u + np.roll(u, 1))
    )


def rms_error(scheme, n):
    x = np.arange(n) / n
    start = np.exp(-(((x - 0.5) / 0.08) ** 2))
    u = start.copy()
    for _ in range(round(n / courant)):
        u = scheme(u, courant)
    return np.sqrt(np.mean((u - start) ** 2))


print(f"{'points':>7} {'upwind':>10} {'ratio':>6} {'Lax-Wendroff':>13} {'ratio':>6}")
previous = None
for n in (40, 80, 160, 320, 640):
    a = rms_error(upwind, n)
    b = rms_error(lax_wendroff, n)
    ratios = ("", "") if previous is None else (f"{previous[0] / a:.1f}", f"{previous[1] / b:.1f}")
    print(f"{n:>7} {a:>10.5f} {ratios[0]:>6} {b:>13.6f} {ratios[1]:>6}")
    previous = (a, b)
```

```text
 points     upwind  ratio  Lax-Wendroff  ratio
     40    0.11296             0.064504
     80    0.07319    1.5      0.021052    3.1
    160    0.04330    1.7      0.005559    3.8
    320    0.02391    1.8      0.001401    4.0
    640    0.01263    1.9      0.000351    4.0
```

The upwind ratio approaches 2 and the Lax-Wendroff ratio approaches 4. For a
smooth bump, a second-order scheme gains a factor of 10 in error for a threefold
finer grid. Upwind needs a tenfold finer grid for the same gain.

## What the tables show

- FTCS is unstable for advection at every Courant number.
- Upwind is stable up to $C = 1$ and creates no new extremes, but it diffuses.
- Its diffusion is $(c Delta x / 2)(1 - C)$, and the measured spread agrees.
- Lax-Wendroff is second order, and it rings at sharp edges.
- At $C = 1$ upwind has no error: it shifts the profile by exactly one cell.
