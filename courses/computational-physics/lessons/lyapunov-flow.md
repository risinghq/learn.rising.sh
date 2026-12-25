# The Lyapunov exponent of a flow

The Lorenz lesson timed one split between two starts and called the growth rate
about $0.9$. The Hénon–Heiles lesson showed that one energy holds both order and
chaos. This lesson turns the rate into a number you can compute for any start,
and uses it to tell the two apart.

You need RK4 and the Lorenz equations from the first lessons of this unit.

## A rate that does not saturate

Two copies at gap $d_0$ part as $d(t) approx d_0 thin e^(lambda t)$, but only
while the gap is small. Once it reaches the size of the attractor it stops
growing, and the formula is wrong. A long run needs a gap that stays small.

The fix is to reset it. After each short interval $tau$ we:

1. measure the gap $d$,
2. add $ln(d / d_0)$ to a running sum,
3. pull the second copy back along the line from the first until the gap is
   $d_0$ again.

The sum divided by the total time is the exponent:

$$
lambda = 1 / T sum_k ln (d_k / d_0)
$$

Pulling back along the same line keeps the direction in which the gap grows
fastest, so the average finds the largest rate. The step is small enough to
write as a function of its own.

```exercise
renormalise
```

## Lorenz again

We start from a point already on the attractor. We use $d_0 = 10^(-8)$, pull
back every 10 steps of $Delta t = 0.01$, and run for three total times.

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


def renormalise(a, b, d0):
    d = math.dist(a, b)
    return [p + (q - p) * d0 / d for p, q in zip(a, b)], math.log(d / d0)


def lyapunov(dt, steps, d0=1e-8, every=10):
    a = [1.0, 1.0, 1.0]
    for _ in range(2000):
        a = rk4_step(lorenz, a, dt)
    b = [a[0] + d0, a[1], a[2]]
    total = 0.0
    for step in range(1, steps + 1):
        a = rk4_step(lorenz, a, dt)
        b = rk4_step(lorenz, b, dt)
        if step % every == 0:
            b, growth = renormalise(a, b, d0)
            total += growth
    return total / (steps * dt)


for steps in (5000, 20000, 80000):
    print(f"T = {steps * 0.01:>5.0f}  lambda = {lyapunov(0.01, steps):.3f}")
```

```text
T =    50  lambda = 0.906
T =   200  lambda = 0.901
T =   800  lambda = 0.904
```

The estimate settles near $0.90$. It is an average over a finite time, so the
third digit still moves with the run length. A longer run, or several starts,
narrows it.

**Calculate.** With $lambda = 0.9$, in how many time units does a gap multiply
by $10^6$?

<details data-kind="number" data-answer="15" data-rel=".05">
<summary>Answer</summary>

$ln(10^6) / 0.9 = 13.8 / 0.9 approx 15$ time units. That matches the table in
the Lorenz lesson, where $10^(-6)$ becomes order one a little after $t = 24$
once the gap has also had time to wind round the attractor.

</details>

## Order and chaos at one energy

The same routine works on any flow. Here it is for the Hénon–Heiles orbits of
the last lesson, with $Delta t = 0.02$ and 50000 steps, so $T = 1000$.

### Before you run it, guess

For the four starts below, what does $lambda$ look like?

1. Positive for all four, since the system is nonlinear.
2. Zero for the first two, small and positive for the third, larger for the
   fourth.
3. Zero for all four, since energy is conserved.

<details data-answer="2">
<summary>Result</summary>

The second. Energy conservation says nothing about neighbouring orbits. The two
orbits on tori, at $E = 1/12$ and the first one at $E = 1/8$, give $lambda = 0$
to three digits: on a torus a neighbour drifts away only linearly. The orbit in
the chaotic sea at $E = 1/8$ gives $0.046$, and at $E = 1/6$, the escape energy,
the rate is almost three times larger.

</details>

```python playground
import math


def rhs(s):
    x, y, px, py = s
    return [px, py, -x - 2 * x * y, -y - x * x + y * y]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4(s, dt):
    k1 = rhs(s)
    k2 = rhs(shifted(s, k1, 0.5 * dt))
    k3 = rhs(shifted(s, k2, 0.5 * dt))
    k4 = rhs(shifted(s, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(s, k1, k2, k3, k4)]


def renormalise(a, b, d0):
    d = math.dist(a, b)
    return [p + (q - p) * d0 / d for p, q in zip(a, b)], math.log(d / d0)


def start(E, y):
    return [0.0, y, math.sqrt(2 * E - y * y + 2 * y**3 / 3), 0.0]


def lyapunov(s, dt=0.02, steps=50000, d0=1e-8, every=10):
    b = [s[0] + d0, s[1], s[2], s[3]]
    total = 0.0
    for step in range(1, steps + 1):
        s = rk4(s, dt)
        b = rk4(b, dt)
        if step % every == 0:
            b, growth = renormalise(s, b, d0)
            total += growth
    return total / (steps * dt)


for E, y in [(1 / 12, 0.1), (1 / 8, 0.1), (1 / 8, -0.1), (1 / 6, -0.1)]:
    print(f"E = 1/{round(1 / E)}  y0 = {y:+.1f}  lambda = {lyapunov(start(E, y)):.3f}")
```

```text
E = 1/12  y0 = +0.1  lambda = 0.000
E = 1/8  y0 = +0.1  lambda = 0.000
E = 1/8  y0 = -0.1  lambda = 0.046
E = 1/6  y0 = -0.1  lambda = 0.132
```

A finite run never gives exactly zero for a regular orbit. It gives a value that
shrinks toward zero as the run grows. A chaotic orbit gives a value that stops
falling. That difference, not any single number, is the test.

## What the tables show

- $lambda$ is the average of $ln(d / d_0)$ over many short steps, with the gap
  reset each time. Without the reset the estimate stops at the size of the
  attractor.
- Lorenz gives about $0.90$, so a gap grows by a factor $e$ every $1.1$ time
  units.
- At fixed energy, Hénon–Heiles gives $lambda = 0$ on a torus and $lambda > 0$
  in the chaotic sea. It agrees with what the section showed.

Next, a system you can build from a desk toy, with the same measurement.
