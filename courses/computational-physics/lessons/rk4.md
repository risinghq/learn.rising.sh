# Runge-Kutta: a fourth-order method

Leapfrog is second order. For a smooth problem and a tight error you want more.
The classic fourth-order Runge-Kutta method, RK4, divides the error by 16 each
time you halve the step. It costs four force evaluations per step instead of
one.

You need the order of a method from the convergence lesson.

## Four slopes in one step

Write the system as $dot(arrow(y)) = f ( arrow(y) )$. For the oscillator,
$arrow(y) = ( x , v )$ and $f ( arrow(y) ) = ( v , - x )$. Euler follows the
slope at the start of the step. RK4 measures the slope four times:

$$
k_1 = f ( y ) wide k_2 = f lr((y + inline((Delta t)/2) k_1))
$$

$$
k_3 = f lr((y + inline((Delta t)/2) k_2)) wide k_4 = f ( y + Delta t thin k_3 )
$$

and takes a weighted average, with the two midpoint slopes counting double:

$$
y_(n + 1) = y_n + (Delta t)/6 thin ( k_1 + 2 k_2 + 2 k_3 + k_4 )
$$

The weights are the Simpson rule. They are chosen so that the Taylor series of
the step matches the exact one up to $Delta t^4$.

### Before you run it, guess

You integrate the oscillator with RK4 and $Delta t = 0.1$, as in the first
lesson. Leapfrog kept the energy within 1% for ever. After 1000 steps, $t =
100$, what do you expect from RK4?

1. The energy has grown, as with Euler.
2. The energy is 0.5 to within a few parts in $10^5$.
3. The energy is badly off, because RK4 does not respect energy.

<details data-answer="2">
<summary>Result</summary>

The second. RK4 is far more accurate per step than leapfrog. Its small loss
always has the same sign, though, so it adds up, as the longer runs below show.

</details>

## Run it

```python playground
def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    k3 = f(shifted(y, k2, 0.5 * dt))
    k4 = f(shifted(y, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(y, k1, k2, k3, k4)]


def oscillator(y):
    return [y[1], -y[0]]


def energy(y):
    return 0.5 * (y[0] ** 2 + y[1] ** 2)


dt = 0.1
y = [1.0, 0.0]
for step in range(1, 1001):
    y = rk4_step(oscillator, y, dt)
    if step in (10, 100, 1000):
        print(f"t = {step * dt:>5.0f}  E = {energy(y):.6f}")
```

```text
t =     1  E = 0.500000
t =    10  E = 0.499999
t =   100  E = 0.499993
```

The step is the same as the one that made Euler's energy grow sevenfold, and RK4
keeps five digits. If you let the same loop run for $10^5$ steps, the energy
goes on falling: 0.499931 at $t = 1000$ and 0.499307 at $t = 10000$.

**Calculate.** With the same step, leapfrog's energy never dips more than
0.00125 below 0.5. At about what time has RK4 lost that much?

<details data-kind="number" data-answer="18000" data-rel=".06">
<summary>Answer</summary>

RK4 loses 0.000693 in 10000 time units, so it needs $10000 times 0.00125 /
0.000693 approx 18000$, some 2900 laps. Until then RK4 has the better energy.
After that leapfrog does, with a quarter of the force evaluations.

</details>

**Think.** Leapfrog's energy error is larger at $t = 100$ than RK4's, but it
never grows. RK4's is tiny and does not stop growing. Which would you pick for a
planet that must stay in orbit for a billion years?

<details data-kind="written" data-id="billion-years">
<summary>Answer</summary>

Leapfrog. For a short, precise run RK4 wins. For a long run of a system that
conserves energy, a bounded error beats a small one that accumulates. Leapfrog
is symplectic: it follows a nearby system exactly, and that system's energy does
not drift. RK4 has no such property.

- Leapfrog.
- Its energy error stays bounded because it is symplectic.
- RK4's error accumulates, however small it starts.

</details>

## Choose by the question

| You need                                  | Use      |
| ----------------------------------------- | -------- |
| A short run, accurate to many digits      | RK4      |
| A very long run of a conservative system  | Leapfrog |
| Forces that depend on velocity (friction) | RK4      |

Leapfrog needs forces that depend on position only. RK4 takes any
$dot(arrow(y)) = f ( arrow(y) )$, which is why you wrote it for a list: you can
reuse it for the chaotic system in the Lorenz lesson.

```exercise
rk4-step
fix-rk4
```

## Summary

- RK4 measures four slopes per step and averages them with weights 1, 2, 2, 1.
- Its error falls like $Delta t^4$.
- It takes any system $dot(arrow(y)) = f ( arrow(y) )$.
- It does not conserve energy exactly: the error is small and it accumulates.
- Pick leapfrog for long runs that conserve energy and RK4 for short precise
  ones.

To go further on your own:

- Use `observed_order` with an RK4 version of `final_error`. Do you get 4?
- Add friction, $dot.double(x) = - x - 0.1 thin v$, and check that the energy
  decays at the rate the exact solution has.
