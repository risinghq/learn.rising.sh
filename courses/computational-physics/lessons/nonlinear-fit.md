# Nonlinear fits

A line is linear in its parameters. Most physical models are not. A decay $a
e^(-k t)$ is linear in $a$ and not in $k$. We cannot write a closed form. We
linearise instead and step.

You need the chi-squared lesson. We use `np.linalg.solve`.

## Linearise and solve

Start from guesses $(a, k)$. Change the parameters by a small $delta$. To first
order the model moves by $J delta$, with $J$ the matrix of derivatives:

$$
J_(i 1) = e^(-k t_i), quad J_(i 2) = -a t_i e^(-k t_i)
$$

We want $J delta$ to cancel the residual $r = y - f$. That is a linear least
squares problem with the normal equations $J^T J delta = J^T r$. We add $delta$
to the guesses and repeat. This is the Gauss–Newton method.

Write one step.

```exercise
gauss-newton
```

## Run it

We draw 25 points from $3 e^(-0.8 t)$, add noise of 0.05 and start far from the
answer at $(1, 0.3)$. The table prints $chi^2$ at each step.

```python playground
import numpy as np

rng = np.random.default_rng(5)
t = np.linspace(0, 4, 25)
sigma = 0.05
y = 3.0 * np.exp(-0.8 * t) + rng.normal(0, sigma, t.size)

a, k = 1.0, 0.3
print("step      a      k   chi2")
for step in range(7):
    e = np.exp(-k * t)
    r = y - a * e
    print(f"{step:4d} {a:6.3f} {k:6.3f} {np.sum((r / sigma) ** 2):6.1f}")
    J = np.column_stack([e, -a * t * e])
    d = np.linalg.solve(J.T @ J, J.T @ r)
    a, k = a + d[0], k + d[1]

cov = np.linalg.inv(J.T @ J) * sigma**2
print(f"a = {a:.3f} +- {np.sqrt(cov[0, 0]):.3f}")
print(f"k = {k:.3f} +- {np.sqrt(cov[1, 1]):.3f}")
```

```text
step      a      k   chi2
   0  1.000  0.300 4969.3
   1  2.707  1.027  726.4
   2  2.939  0.707   95.7
   3  2.974  0.791   19.2
   4  2.978  0.798   19.0
   5  2.978  0.798   19.0
   6  2.978  0.798   19.0
a = 2.978 +- 0.032
k = 0.798 +- 0.013
```

The first steps cut $chi^2$ by a factor of 7, then 8, then 5. From step 3 on the
change is below the print precision. Near the minimum the linearisation is
accurate, so the method converges fast. The matrix $(J^T J)^(-1) sigma^2$ is the
covariance of the parameters, and its diagonal gives the error bars.

The final $chi^2$ is 19.0 for 23 degrees of freedom, a reduced value of 0.83.
The fit is acceptable.

### Before you run it, guess

We run the fit from four starts, some far from the truth. How many reach
$(2.978, 0.798)$?

1. All of them. The problem is smooth.
2. Only the first.
3. Two of them.

<details data-answer="2">
<summary>Result</summary>

Option 2, in the run below. Only the start $(1, 0.3)$ converges. The step can
overshoot into a region where the model is flat, and then $J$ has almost no
information. Gauss–Newton needs a start that is near enough.

</details>

```python playground
import numpy as np

rng = np.random.default_rng(5)
t = np.linspace(0, 4, 25)
y = 3.0 * np.exp(-0.8 * t) + rng.normal(0, 0.05, t.size)

for a, k in ((1.0, 0.3), (0.5, 4.0), (3.0, -1.5), (-2.0, 2.0)):
    start = (a, k)
    status = "failed"
    for step in range(40):
        e = np.exp(-k * t)
        J = np.column_stack([e, -a * t * e])
        try:
            d = np.linalg.solve(J.T @ J, J.T @ (y - a * e))
        except np.linalg.LinAlgError:
            break
        a, k = a + d[0], k + d[1]
        if not np.isfinite(a + k) or abs(k) > 50:
            status = "failed"
            break
        ok = abs(a - 2.978) < 0.01 and abs(k - 0.798) < 0.01
        status = "converged" if ok else "failed"
    print(f"start {start}: {status}")
```

```text
start (1.0, 0.3): converged
start (0.5, 4.0): failed
start (3.0, -1.5): failed
start (-2.0, 2.0): failed
```

Start $(0.5, 4)$ puts the model almost at zero after the first few points. The
derivatives vanish and the step jumps far away. The usual repair damps the step.
Levenberg–Marquardt adds $lambda$ to the diagonal of $J^T J$. A large $lambda$
gives a short, safe gradient step. A small $lambda$ gives the Gauss–Newton step.
We shrink $lambda$ while the fit improves and raise it when a step fails.

One start tells us little. Landau and Páez advise repeating the search from a
grid of starting values, to check that the minimum is global and not a local
one. We run 30 starts, with $a$ from 0.5 to 6 and $k$ from 0.1 to 3.

```python playground
import numpy as np

rng = np.random.default_rng(5)
t = np.linspace(0, 4, 25)
y = 3.0 * np.exp(-0.8 * t) + rng.normal(0, 0.05, t.size)


def fit(a, k):
    for _ in range(40):
        e = np.exp(-k * t)
        J = np.column_stack([e, -a * t * e])
        try:
            d = np.linalg.solve(J.T @ J, J.T @ (y - a * e))
        except np.linalg.LinAlgError:
            return None
        a, k = a + d[0], k + d[1]
        if not np.isfinite(a + k) or abs(k) > 50:
            return None
    return a, k


good = total = 0
for a0 in (0.5, 1, 2, 3, 4, 6):
    for k0 in (0.1, 0.3, 0.8, 1.5, 3):
        total += 1
        r = fit(a0, k0)
        good += r is not None and abs(r[0] - 2.978) < 0.01 and abs(r[1] - 0.798) < 0.01
print("most starts reach the minimum:", good > total / 2)
print("some starts fail:", good < total)
```

```text
most starts reach the minimum: True
some starts fail: True
```

Most starts reach the minimum, but some fail, so a single unlucky guess is a
real risk. Keep the answer with the lowest $chi^2$, and distrust a fit that
moves when you change the start.

**Calculate.** The decay has a half-life of $ln 2 slash k$. With $k = 0.798
plus.minus 0.013$, what are the half-life and its error?

<details data-kind="written" data-id="half-life-error">
<summary>Answer</summary>

$ln 2 slash 0.798 = 0.869$. The relative error of $k$ is 0.013 over 0.798, or
1.6 percent, and the half-life inherits it: $0.869 times 0.016 approx 0.014$.
The next lesson does this in general.

- The half-life is $ln 2 slash k approx 0.869$.
- The relative error of $k$ is about 1.6 percent.
- The half-life has the same relative error, so its error is about 0.014.

</details>

## What the table shows

- Gauss–Newton fits a nonlinear model by solving a linear least squares problem
  at each step.
- Near the minimum it converges in a few steps. The covariance $(J^T J)^(-1)
  sigma^2$ gives the parameter errors.
- A bad start can send it to a flat region. Damp the step, or start from a
  linear fit of the logarithm.
