# Adaptive steps: spend effort where the motion is hard

A fixed step is a bet that the motion is equally hard everywhere. An orbit with
eccentricity 0.9 is not. The planet crawls near the far point and whips past the
star at the near point. One step that is small enough for the whip wastes
thousands of steps on the crawl. This lesson lets the method choose its own
step.

You need RK4 and the order of a method from the convergence lesson.

## The cost of one size for all

Start at the near point of an orbit with $e = 0.9$ and run one period with RK4.
The planet must come back to where it began, so the distance from the start is
the error.

```python playground
import math


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    k3 = f(shifted(y, k2, 0.5 * dt))
    k4 = f(shifted(y, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(y, k1, k2, k3, k4)]


def kepler(y):
    x, yy, vx, vy = y
    r3 = (x * x + yy * yy) ** 1.5
    return [vx, vy, -x / r3, -yy / r3]


def start(e):
    return [1 - e, 0.0, 0.0, math.sqrt((1 + e) / (1 - e))]


def fixed(e, steps):
    y, dt = start(e), 2 * math.pi / steps
    for _ in range(steps):
        y = rk4_step(kepler, y, dt)
    return y


def miss(y, e):
    y0 = start(e)
    return math.dist(y[:2], y0[:2])


e = 0.9
for steps in (200, 1000, 5000):
    print(f"fixed {steps:>5} steps   miss = {miss(fixed(e, steps), e):.2e}")
```

```text
fixed   200 steps   miss = 6.09e-01
fixed  1000 steps   miss = 1.77e-02
fixed  5000 steps   miss = 1.86e-05
```

Five thousand steps are needed for an error of $2 times 10^(-5)$. Most of them
are spent far from the star, where 200 would do.

## Estimate the error you cannot see

You do not know the true answer, so you cannot measure the error. You can
compare two answers of different quality. Take one step of size $h$. Then take
two steps of size $h / 2$ from the same start. For RK4 the local error of a step
is $C h^5$. The two half steps make about $2 C (h/2)^5 = C h^5 / 16$. So the
difference between the two answers is

$$
Delta = y_"whole" - y_"half" approx C h^5 (1 - 1/16) = 15 / 16 thin C h^5
$$

and the error of the better answer is about $Delta / 15$. This is step doubling.
It costs three RK4 steps for every trial.

## Choose the next step

You want the error per step to equal a tolerance $"tol"$. The error scales like
$h^5$, so a step that made error $epsilon$ should be rescaled by

$$
h_"new" = h thin (("tol") / epsilon)^(1/5)
$$

Two guards keep this safe. A factor 0.9 aims a little under the tolerance, so
you do not sit on the edge and reject half the steps. And the step may change by
at most a factor 5 up or $1/5$ down, so one lucky estimate cannot throw it away.

```exercise
next-step-size
```

If the error is above `tol`, reject the step and try again with the smaller $h$.
If it is at or below, accept the better answer and move on.

## Run it

### Before you run it, guess

You tighten the tolerance by a factor of $10^4$, from $10^(-4)$ to $10^(-8)$.
Roughly how many times more steps does the method take?

1. $10^4$ times, one for one with the tolerance.
2. About 5 times.
3. About 100 times.

<details data-answer="2">
<summary>Result</summary>

The second. The error per step falls as $h^5$, so a factor $10^4$ in tolerance
needs $h$ smaller by only $(10^4)^(1/5) = 6.3$. The run below takes 29 steps,
then 138. That is why high-order adaptive methods reach very small errors
cheaply.

</details>

```python playground
import math


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    k3 = f(shifted(y, k2, 0.5 * dt))
    k4 = f(shifted(y, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(y, k1, k2, k3, k4)]


def kepler(y):
    x, yy, vx, vy = y
    r3 = (x * x + yy * yy) ** 1.5
    return [vx, vy, -x / r3, -yy / r3]


def next_step(h, err, tol):
    factor = 0.9 * (tol / err) ** 0.2
    return h * min(5.0, max(0.2, factor))


def adaptive(f, y, t_end, tol, h=0.01):
    t, sizes = 0.0, []
    while t < t_end:
        h = min(h, t_end - t)
        whole = rk4_step(f, y, h)
        half = rk4_step(f, rk4_step(f, y, h / 2), h / 2)
        err = max(abs(a - b) for a, b in zip(whole, half)) / 15 + 1e-300
        if err <= tol:
            t, y = t + h, half
            sizes.append(h)
        h = next_step(h, err, tol)
    return y, sizes


e = 0.9
y0 = [1 - e, 0.0, 0.0, math.sqrt((1 + e) / (1 - e))]
for tol in (1e-4, 1e-6, 1e-8):
    y, sizes = adaptive(kepler, y0, 2 * math.pi, tol)
    print(
        f"tol = {tol:.0e}   steps = {len(sizes):>4}   miss = {math.dist(y[:2], y0[:2]):.2e}   h from {min(sizes):.4f} to {max(sizes):.3f}"
    )
```

```text
tol = 1e-04   steps =   29   miss = 2.80e-02   h from 0.0023 to 1.398
tol = 1e-06   steps =   60   miss = 1.11e-03   h from 0.0017 to 0.684
tol = 1e-08   steps =  138   miss = 3.57e-05   h from 0.0018 to 0.268
```

At $10^(-8)$ the method needs 138 accepted steps and reaches $3.6 times
10^(-5)$, an error between the fixed runs of 1000 and 5000 steps. Each trial
costs three RK4 steps, so even counting those the cost is under 500 steps
against 5000. The step ranges from 0.002 at the near point to 0.27 far away: a
factor of 150.

**Calculate.** At a distance $r$ from the Sun, the time in which the motion
changes goes as $r^(3 / 2)$. This orbit goes from $r = 0.1$ to $r = 1.9$. By
what factor does that time change?

<details data-kind="number" data-answer="83" data-rel=".03">
<summary>Answer</summary>

$(1.9 / 0.1)^(3 / 2) approx 83$. Nobody told the program about the third law. It
found steps with a range of the same order by watching its own error.

</details>

In your own work you will rarely write this loop. `scipy.integrate.solve_ivp`
runs the same idea with a cheaper estimate: two formulas, of orders 4 and 5,
share their slopes, so an accepted step costs six evaluations and not eleven.

## Local error is not global error

The tolerance bounds the error of one step. Over many steps the errors add, and
for an orbit they also change the phase, so the final miss is larger than `tol`.
The table shows it: $10^(-6)$ gave a miss of $10^(-3)$. Treat `tol` as a dial
that moves the answer's error in the right direction, and confirm the final
error with a run at half the tolerance, as the convergence lesson did with the
step.

## Summary

- An adaptive method chooses the step from an estimate of the local error.
- Step doubling gives that estimate: $Delta / 15$ for a fourth-order method.
- The new step is $h (("tol") / epsilon)^(1/5)$, with a safety factor and
  limits.
- A tighter tolerance costs few extra steps for a high-order method.
- Local error is not global error: check the final answer by changing `tol`.

To go further on your own:

- Count rejected steps. How does the share of rejections change with the 0.9
  safety factor?
- Run the same loop on the Lorenz system. Does the step stay roughly constant?
