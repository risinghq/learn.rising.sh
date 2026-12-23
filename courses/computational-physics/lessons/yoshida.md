# Symplectic fourth order: Yoshida's step

Leapfrog keeps the energy of an orbit bounded forever, but it is only second
order. RK4 is fourth order, but its energy drifts away. You can have both. Take
leapfrog as a building block and combine three of them so the second-order error
cancels.

You need leapfrog from the first lesson and the order of a method from the
convergence lesson.

## Three leapfrogs make one better step

A leapfrog step is symmetric in time: running it forward and then backward
returns to the start. A symmetric method has only even error terms, $h^2$,
$h^4$, and so on. Yoshida found that a step made of three leapfrog steps of
sizes $w_1 h$, $w_0 h$ and $w_1 h$ cancels the $h^2$ term when

$$
w_1 = 1 / (2 - 2^(1 slash 3)), quad w_0 = - 2^(1 slash 3) / (2 - 2^(1 slash 3))
$$

The weights add up to 1, so the three sub-steps together advance time by $h$.
The middle weight is negative: the method steps backward for a moment. That is
what removes the leading error.

```exercise
yoshida-step
```

## Compare on a long orbit

Run an orbit with $e = 0.5$ for 1000 periods. Give each method about the same
number of force evaluations per orbit: 300 for leapfrog, 100 steps (three
evaluations each) for Yoshida and 75 steps (four each) for RK4. Record the worst
energy error.

### Before you run it, guess

RK4 is fourth order, like Yoshida. After 1000 orbits at the same cost, how do
their energy errors compare?

1. About the same.
2. RK4 is a bit worse.
3. RK4 is hundreds of times worse.

<details data-answer="3">
<summary>Result</summary>

The third. RK4 makes an error in the energy of $6.5 times 10^(-2)$, Yoshida $1.6
times 10^(-4)$. The order says how fast the error shrinks when you shrink the
step. It does not say whether the error stays bounded. RK4's energy error grows
with every orbit. Yoshida's oscillates and never grows, because each sub-step is
symplectic.

</details>

```python playground
import math


def accel(x, y):
    r3 = (x * x + y * y) ** 1.5
    return -x / r3, -y / r3


def leapfrog(s, dt):
    x, y, vx, vy = s
    ax, ay = accel(x, y)
    vx, vy = vx + 0.5 * dt * ax, vy + 0.5 * dt * ay
    x, y = x + dt * vx, y + dt * vy
    ax, ay = accel(x, y)
    return [x, y, vx + 0.5 * dt * ax, vy + 0.5 * dt * ay]


CBRT2 = 2 ** (1 / 3)
W1 = 1 / (2 - CBRT2)
W0 = -CBRT2 / (2 - CBRT2)


def yoshida(s, dt):
    for w in (W1, W0, W1):
        s = leapfrog(s, w * dt)
    return s


def deriv(s):
    ax, ay = accel(s[0], s[1])
    return [s[2], s[3], ax, ay]


def rk4(s, dt):
    def add(a, k, h):
        return [p + h * q for p, q in zip(a, k)]

    k1 = deriv(s)
    k2 = deriv(add(s, k1, dt / 2))
    k3 = deriv(add(s, k2, dt / 2))
    k4 = deriv(add(s, k3, dt))
    return [p + dt / 6 * (a + 2 * b + 2 * c + d) for p, a, b, c, d in zip(s, k1, k2, k3, k4)]


def energy(s):
    x, y, vx, vy = s
    return 0.5 * (vx * vx + vy * vy) - 1 / math.hypot(x, y)


def worst_drift(step, steps_per_orbit, orbits):
    e = 0.5
    s = [1 - e, 0.0, 0.0, math.sqrt((1 + e) / (1 - e))]
    e0, dt, worst = energy(s), 2 * math.pi / steps_per_orbit, 0.0
    for _ in range(orbits * steps_per_orbit):
        s = step(s, dt)
        worst = max(worst, abs(energy(s) - e0))
    return worst


runs = (("leapfrog", leapfrog, 300), ("yoshida", yoshida, 100), ("rk4", rk4, 75))
for name, step, n in runs:
    print(f"{name:9s} {n:4d} steps per orbit   worst |dE| = {worst_drift(step, n, 1000):.2e}")
print()
for name, step, n in runs[:2]:
    a = worst_drift(step, n, 100)
    b = worst_drift(step, 2 * n, 100)
    print(f"{name:9s} halving the step divides the drift by {a / b:.1f}")
```

```text
leapfrog   300 steps per orbit   worst |dE| = 5.97e-04
yoshida    100 steps per orbit   worst |dE| = 1.57e-04
rk4         75 steps per orbit   worst |dE| = 6.53e-02

leapfrog  halving the step divides the drift by 4.0
yoshida   halving the step divides the drift by 15.5
```

## What the table shows

- Leapfrog's drift falls by 4 when the step halves: second order.
- Yoshida's falls by about 16: fourth order.
- The energy error of both is bounded over the run. RK4's is not.

The price is the negative step. The sub-step $w_0 h$ is about $-1.70 h$, and
$w_1 h$ is about $1.35 h$, so the method wanders further than one step in
between. For a stiff force that is a limit on $h$.

**Think.** Yoshida's rule can be applied again to Yoshida's own step to reach
sixth order. What would you expect to pay in force evaluations per step?

<details data-kind="number" data-answer="9">
<summary>Answer</summary>

Nine: three times as many as the fourth-order step. Each level of the recursion
multiplies the cost by three, so the sixth-order step takes nine leapfrog steps
and 9 force evaluations instead of 3. Schemes designed for sixth order from the
start use fewer stages, but the recursion is the easy one to derive.

</details>

## To think about

Write your answer first. Then compare it with the reference and tick the points
you made.

**Drag.** Why can leapfrog not be used for a force that depends on the velocity,
such as drag? Does Yoshida change that?

<details data-kind="written" data-id="drag">
<summary>Answer</summary>

Leapfrog alternates a kick that needs only the position with a drift that needs
only the velocity. A force that depends on the velocity breaks that split, so
the kick is no longer a simple update. Yoshida only composes leapfrog steps, so
it keeps the same limit. Drag also loses energy, so there is no conserved energy
for a symplectic method to protect.

- The force must depend on position only, so the kick and the drift stay
  separate.
- Yoshida is a composition of leapfrog steps and inherits the same limit.
- Drag dissipates energy, so symplectic structure has nothing to preserve.

</details>

**A billion years.** RK4 and Yoshida are both fourth order. Which would you
trust for a solar-system run over a billion years?

<details data-kind="written" data-id="long-run">
<summary>Answer</summary>

Yoshida. At equal order the first orbits look alike. Over many orbits RK4's
energy error grows steadily in one direction, while a symplectic step keeps the
energy error bounded and oscillating. The position still picks up a phase error
that grows with time, so a long run asks for a small step either way.

- Names Yoshida, the symplectic method.
- RK4's energy error drifts one way and keeps growing.
- The symplectic energy error stays bounded.
- Both are fourth order, so the short-run error is similar.

</details>

**Backwards in time.** A negative step reverses time. Would that be allowed for
a heat equation?

<details data-kind="written" data-id="heat">
<summary>Answer</summary>

No. Run backwards, the heat equation amplifies fine detail: a mode with
wavenumber $k$ grows like $e^(D k^2 t)$, so rounding error explodes. Yoshida's
middle weight $w_0$ is negative, so the method takes a backward sub-step and
would be unstable for diffusion. It suits time-reversible dynamics.

- Backward diffusion amplifies short wavelengths, so it is ill-posed.
- Yoshida's middle weight is negative, so it contains a backward sub-step.
- The method needs time-reversible dynamics, which diffusion lacks.

</details>

## Summary

- A symmetric method has only even-order error terms.
- Three leapfrog steps with weights $w_1, w_0, w_1$ give a fourth-order,
  symplectic step.
- Order says how fast the error shrinks. Symplectic says the energy error stays
  bounded.
- For long orbits, use a symplectic method. For short, accurate runs, RK4 or an
  adaptive method.

To go further on your own:

- Make a plot of energy error against time for the three methods.
- Try $e = 0.9$. Which method fails first as the step grows?
