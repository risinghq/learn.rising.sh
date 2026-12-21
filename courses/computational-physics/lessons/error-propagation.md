# Error propagation

We rarely want the number we measure. We measure a length and a period and want
$g$. We want the error on $g$ from the errors on the length and the period.
There is a formula. We check it against a simulation.

You need the nonlinear fits lesson. We use central differences.

## The formula

Let $f(x_1, dots.h, x_n)$ depend on independent measurements with errors
$sigma_i$. To first order $f$ changes by $sum_i (partial f slash partial x_i)
delta_i$. Independent errors add in quadrature:

$$
sigma_f = sqrt(sum_i ((partial f) / (partial x_i) sigma_i)^2)
$$

We do not need the partial derivatives by hand. A central difference gives them
for any $f$ we can call.

```exercise
propagate
```

## A pendulum measures g

A pendulum of length $L = 1.000 plus.minus 0.002$ m has period $T = 2.007
plus.minus 0.005$ s. Then $g = 4 pi^2 L slash T^2$. The formula gives $(sigma_g
slash g)^2 = (sigma_L slash L)^2 + (2 sigma_T slash T)^2$. We compare it with a
Monte Carlo run. We draw $L$ and $T$ from Gaussians 200 000 times and take the
spread of $g$.

```python playground
import numpy as np

L, sL = 1.000, 0.002
T, sT = 2.007, 0.005


def g(L, T):
    return 4 * np.pi**2 * L / T**2


rel = np.sqrt((sL / L) ** 2 + (2 * sT / T) ** 2)
print(f"g = {g(L, T):.3f}")
print(f"formula      sigma_g = {g(L, T) * rel:.3f}")

rng = np.random.default_rng(1)
samples = g(rng.normal(L, sL, 200000), rng.normal(T, sT, 200000))
print(f"Monte Carlo  sigma_g = {samples.std():.3f}")
print(f"adding errors linearly would give {g(L, T) * (sL / L + 2 * sT / T):.3f}")
```

```text
g = 9.801
formula      sigma_g = 0.053
Monte Carlo  sigma_g = 0.053
adding errors linearly would give 0.068
```

The two agree to the printed digits. Adding the relative errors linearly gives
0.068, which is 28 percent too large. Errors that are independent partly cancel,
and the quadrature sum accounts for that. The period dominates. Its relative
error is doubled by the square, and it is 0.25 percent against 0.2 percent for
the length, so 0.5 percent in all.

### Before you run it, guess

The formula is first order. We take $e^x$ at $x = 1$ with growing errors on $x$.
Where does the formula $sigma_f = e sigma_x$ first fail by more than 10 percent?

1. At $sigma_x = 0.05$.
2. At $sigma_x = 0.5$.
3. It never fails for a Gaussian $x$.

<details data-answer="2">
<summary>Result</summary>

Option 2, shown by the table below. At 0.05 the two agree. At 0.5 the simulation
gives 1.64 against the formula's 1.36, a gap of 20 percent. At 1.0 it is more
than double.

</details>

```python playground
import numpy as np

rng = np.random.default_rng(2)
for s in (0.05, 0.5, 1.0):
    x = rng.normal(1.0, s, 400000)
    first_order = np.e * s
    print(
        f"x = 1 +- {s:4.2f}: first order {first_order:5.3f}, Monte Carlo {np.std(np.exp(x)):5.3f}"
    )
```

```text
x = 1 +- 0.05: first order 0.136, Monte Carlo 0.136
x = 1 +- 0.50: first order 1.359, Monte Carlo 1.640
x = 1 +- 1.00: first order 2.718, Monte Carlo 5.912
```

The formula replaces $f$ by its tangent. It holds while the tangent is a good
picture of $f$ across a few $sigma$. When it is not, simulate. Draw the inputs,
push each draw through $f$ and take the spread. The result also shows skew,
which a single $sigma_f$ cannot.

**Calculate.** A resistance $R = V slash I$ has $V = 5.00 plus.minus 0.05$ V and
$I = 0.250 plus.minus 0.005$ A. What is the error of $R$?

<details data-kind="number" data-answer="0.45" data-rel=".05">
<summary>Answer</summary>

$R = 20.0$ ohm. The relative errors are 1 percent and 2 percent. In quadrature
they give $sqrt(1 + 4) = 2.24$ percent, so $sigma_R = 0.45$ ohm.

</details>

## What the tables show

- Independent errors combine in quadrature, weighted by the partial derivatives.
- Linear addition overestimates. Here it gave 0.068 against the correct 0.053.
- The formula is first order. When the errors are large against the curvature of
  $f$, a Monte Carlo run is the check.
