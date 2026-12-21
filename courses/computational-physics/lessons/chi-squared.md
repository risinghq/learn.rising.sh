# Chi-squared and goodness of fit

A fit returns numbers. It does not say whether the model is right. We need a
test that says "this model cannot produce this data". That test is chi-squared,
and the count that goes with it is the degrees of freedom.

You need the least squares lesson. We fit with `np.polyfit`.

## Weighting by the errors

Measurements differ in quality. A point with a small error $sigma_i$ should pull
the fit harder than a noisy one. We divide each residual by its own $sigma_i$:

$$
chi^2 = sum_i ((y_i - f(x_i)) / sigma_i)^2
$$

If the model is right and the errors are Gaussian, each term is the square of a
unit Gaussian, so it averages 1. The sum has mean $N - p$, where $p$ is the
number of fitted parameters. That number is the degrees of freedom. The reduced
chi-squared is $chi^2 slash (N - p)$. It should be near 1.

Write it.

```exercise
reduced-chi2
```

## Choose a model by its chi-squared

We take 15 points from a parabola, add noise of 0.3 and tell the fit that
$sigma = 0.3$. We fit polynomials of degree 0 to 3.

```python playground
import numpy as np

rng = np.random.default_rng(8)
sigma = 0.3
x = np.linspace(0, 10, 15)
y = 1.0 + 0.4 * x - 0.03 * x**2 + rng.normal(0, sigma, x.size)

for deg in (0, 1, 2, 3):
    p = np.polyfit(x, y, deg)
    chi2 = np.sum(((y - np.polyval(p, x)) / sigma) ** 2)
    dof = x.size - (deg + 1)
    print(f"degree {deg}: chi2 = {chi2:7.1f}, dof = {dof:2d}, reduced = {chi2 / dof:5.2f}")
```

```text
degree 0: chi2 =    80.6, dof = 14, reduced =  5.76
degree 1: chi2 =    31.0, dof = 13, reduced =  2.38
degree 2: chi2 =     8.9, dof = 12, reduced =  0.74
degree 3: chi2 =     7.0, dof = 11, reduced =  0.64
```

The straight line has a reduced value of 2.38. It leaves the curve in the data
unexplained, and the test says so. Degree 2 gives 0.74, a good fit. Degree 3
lowers $chi^2$ from 8.9 to 7.0 but spends one degree of freedom. Its reduced
value barely changes, so the extra term buys nothing.

### Before you run it, guess

We add a degree 4 term. What happens to the raw $chi^2$?

1. It rises.
2. It stays at 7.0.
3. It falls, or at most stays the same.

<details data-answer="3">
<summary>Result</summary>

Option 3. A polynomial of higher degree contains the lower ones, so the best fit
cannot get worse. $chi^2$ alone never argues against a bigger model. The reduced
value and the drop per parameter do.

</details>

## What if the errors are wrong?

The test depends on $sigma$. We keep the fit and change only the claimed error.

```python playground
import numpy as np

rng = np.random.default_rng(8)
true_sigma = 0.3
x = np.linspace(0, 10, 15)
y = 1.0 + 0.4 * x - 0.03 * x**2 + rng.normal(0, true_sigma, x.size)
p = np.polyfit(x, y, 2)
r = y - np.polyval(p, x)

for claimed in (0.15, 0.3, 0.6):
    chi2 = np.sum((r / claimed) ** 2)
    print(f"claimed sigma {claimed:.2f}: reduced chi2 = {chi2 / (x.size - 3):5.2f}")
```

```text
claimed sigma 0.15: reduced chi2 =  2.97
claimed sigma 0.30: reduced chi2 =  0.74
claimed sigma 0.60: reduced chi2 =  0.19
```

Claim half the true error and the reduced value is 2.97. Claim double and it is
0.19. A value well above 1 means a wrong model or an underestimated error. A
value well below 1 means an overestimated error or fitted noise. We cannot tell
the two high-side causes apart from the number alone.

## Count the points that miss

There is a check that needs no $chi^2$ table. For Gaussian errors about one
third of the points lie farther than $1 sigma$ from the true curve. We take 200
points and count the misses for a line and for the right parabola.

```python playground
import numpy as np

rng = np.random.default_rng(2)
sigma = 0.3
x = np.linspace(0, 10, 200)
y = 1.0 + 0.4 * x - 0.03 * x**2 + rng.normal(0, sigma, x.size)

for deg in (1, 2):
    p = np.polyfit(x, y, deg)
    miss = np.mean(np.abs(y - np.polyval(p, x)) > sigma)
    print(f"degree {deg}: {100 * miss:.0f} percent of points miss the 1 sigma bar")
```

```text
degree 1: 40 percent of points miss the 1 sigma bar
degree 2: 27 percent of points miss the 1 sigma bar
```

The line leaves 40 percent outside the bar, so too many points miss. The
parabola leaves 27 percent, near the expected 32 percent. If almost no points
miss, the error bars are too large, or the fit follows the noise. Too small a
$chi^2$ is a warning as well, as Landau and Páez stress.

**Calculate.** The chance that a fit with 12 degrees of freedom has a reduced
$chi^2$ of 0.74 or lower is large. The spread of $chi^2$ is $sqrt(2 nu)$, with
$nu$ the degrees of freedom. How wide is the reduced value's scatter for $nu =
12$?

<details data-kind="number" data-answer="0.41" data-rel=".05">
<summary>Answer</summary>

$sqrt(2 nu) slash nu = sqrt(2 slash nu) = sqrt(2 slash 12) approx 0.41$. A
reduced value from 0.6 to 1.4 is a normal outcome, so 0.74 is fine. With few
degrees of freedom you cannot call a value of 1.3 a failure.

</details>

## What the tables show

- $chi^2$ weights each residual by its own error. The reduced value divides by
  $N - p$ and should be near 1.
- The scatter of the reduced value is $sqrt(2 slash nu)$. Judge it against that,
  not against zero.
- Raw $chi^2$ never rises when you add a parameter. Compare reduced values.
- A reduced value far from 1 can mean a wrong model, wrong errors, or both.
