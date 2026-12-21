# Least squares

A theory gives a straight line. An experiment gives scattered points. We pick
the line that sits closest to them. "Closest" has a precise meaning here, and it
leads to a formula with no iteration.

You need the random numbers lesson. We add noise from `np.random.default_rng`.

## The line that minimises the squared error

We have points $(x_i, y_i)$ and the line $y = m x + b$. The error of one point
is the vertical gap $r_i = y_i - m x_i - b$. We minimise the sum of the squares:

$$
S(m, b) = sum_i (y_i - m x_i - b)^2
$$

At the minimum both derivatives vanish. That gives two linear equations, the
normal equations. Their solution is

$$
m = (sum_i (x_i - overline(x))(y_i - overline(y))) / (sum_i (x_i -
overline(x))^2), quad b = overline(y) - m overline(x)
$$

The line passes through the mean point $(overline(x), overline(y))$. We square
the gaps for two reasons. The square is smooth, so the derivative exists. And
positive and negative gaps cannot cancel.

Write the fit.

```exercise
fit-line
```

## Fit noisy data and report an error

We draw 12 points from $y = 2 + 0.5 x$ and add Gaussian noise with spread 0.3.
We fit them, then estimate how well the data fix each parameter. The residual
scatter $s = sqrt(sum r_i^2 slash (N - 2))$ divides by $N - 2$, because two
parameters were fitted. The slope has error $s slash sqrt(sum (x_i -
overline(x))^2)$.

```python playground
import numpy as np

rng = np.random.default_rng(3)
x = np.linspace(0, 10, 12)
y = 2.0 + 0.5 * x + rng.normal(0, 0.3, x.size)

dx = x - x.mean()
m = np.sum(dx * (y - y.mean())) / np.sum(dx**2)
b = y.mean() - m * x.mean()

res = y - (m * x + b)
s = np.sqrt(np.sum(res**2) / (x.size - 2))
err_m = s / np.sqrt(np.sum(dx**2))
err_b = s * np.sqrt(1 / x.size + x.mean() ** 2 / np.sum(dx**2))

ref = np.polyfit(x, y, 1)
print(f"slope     {m:.3f} +- {err_m:.3f}")
print(f"intercept {b:.3f} +- {err_b:.3f}")
print(f"residual scatter {s:.3f}")
print("matches polyfit:", np.allclose([m, b], ref))
```

```text
slope     0.519 +- 0.045
intercept 1.874 +- 0.267
residual scatter 0.492
matches polyfit: True
```

The true slope 0.5 lies within one error bar of the fitted 0.519. The residual
scatter 0.49 is larger than the 0.3 we put in. With 12 points and two fitted
parameters, the scatter itself carries an error near 20 percent, so 0.49 is an
unlucky draw: fewer than one set in a hundred scatters this much.

### Before you run it, guess

We fit again with four times as many points over the same range. The noise stays
at 0.3. What happens to the error of the slope?

1. It halves.
2. It stays the same.
3. It falls to a quarter.

<details data-answer="1">
<summary>Result</summary>

Option 1. The slope error scales as $1 slash sqrt(N)$ for evenly spaced points,
because $sum (x_i - overline(x))^2$ grows in proportion to $N$. Four times the
data halves the error.

</details>

**Calculate.** A slope error comes from $s slash sqrt(sum (x_i -
overline(x))^2)$. You can shrink it with a wider range of $x$ instead of more
points. If the range doubles and $N$ stays fixed, how much does the slope error
change? Give the factor.

<details data-kind="number" data-answer="0.5">
<summary>Answer</summary>

$sum (x_i - overline(x))^2$ grows by a factor of 4, so its square root doubles
and the error halves. Spread the points out. A fit hangs on its lever arm.

</details>

## Points with different errors

Often each point has its own error $sigma_i$. A point with a large error should
count less. We weight each term by $w_i = 1 slash sigma_i^2$ and form the sums
$S = sum w_i$, $S_x = sum w_i x_i$, $S_y = sum w_i y_i$, $S_(x x) = sum w_i
x_i^2$ and $S_(x y) = sum w_i x_i y_i$. With $Delta = S S_(x x) - S_x^2$ the fit
is

$$
b = (S_(x x) S_y - S_x S_(x y)) / Delta, quad m = (S S_(x y) - S_x S_y) / Delta
$$

and the errors follow from the same sums, $sigma_m^2 = S slash Delta$ and
$sigma_b^2 = S_(x x) slash Delta$. This is the form in Landau and Páez. When all
$sigma_i$ are equal it reduces to the line above.

We draw 12 points whose error grows with $x$, as $sigma_i = 0.1 x_i$, from the
same line $y = 2 + 0.5 x$. The weighted fit trusts the small, precise points at
low $x$.

```python playground
import numpy as np

rng = np.random.default_rng(4)
x = np.linspace(1, 10, 12)
sigma = 0.1 * x
y = 2.0 + 0.5 * x + rng.normal(0, sigma)

w = 1 / sigma**2
S, Sx, Sy = w.sum(), (w * x).sum(), (w * y).sum()
Sxx, Sxy = (w * x * x).sum(), (w * x * y).sum()
delta = S * Sxx - Sx**2
a1 = (Sxx * Sy - Sx * Sxy) / delta
a2 = (S * Sxy - Sx * Sy) / delta
print(
    f"weighted   slope {a2:.3f} +- {np.sqrt(S / delta):.3f}, intercept {a1:.3f} +- {np.sqrt(Sxx / delta):.3f}"
)
print(f"correlation of intercept and slope {-Sx / np.sqrt(S * Sxx):.2f}")

m, b = np.polyfit(x, y, 1)
print(f"unweighted slope {m:.3f}, intercept {b:.3f}")
```

```text
weighted   slope 0.512 +- 0.044, intercept 1.954 +- 0.116
correlation of intercept and slope -0.75
unweighted slope 0.558, intercept 1.715
```

The weighted slope 0.512 is close to the true 0.5. The unweighted fit gives
0.558, pulled by the noisy points at large $x$. The correlation is $-0.75$. The
intercept and the slope are tied: a line that tilts up must start lower. When
you quote a derived number such as $m x + b$ at some $x$, you need this
correlation as well as the two errors.

## When the solve goes wrong

We can write the normal equations as a matrix problem. The design matrix $A$ has
a column of $x$ and a column of ones. We solve $A^T A (m, b)^T = A^T y$.

```python playground
import numpy as np

rng = np.random.default_rng(3)
x = np.linspace(0, 10, 12)
y = 2.0 + 0.5 * x + rng.normal(0, 0.3, x.size)

A = np.column_stack([x, np.ones_like(x)])
print("normal-equation matrix A^T A:")
print(np.round(A.T @ A, 1))
m, b = np.linalg.solve(A.T @ A, A.T @ y)
print(f"slope {m:.3f}, intercept {b:.3f}")

xs = x + 1000.0
As = np.column_stack([xs, np.ones_like(xs)])
print("x in 0..10:      condition number below 1e3:", np.linalg.cond(A.T @ A) < 1e3)
print("x in 1000..1010: condition number above 1e9:", np.linalg.cond(As.T @ As) > 1e9)
```

```text
normal-equation matrix A^T A:
[[418.2  60. ]
 [ 60.   12. ]]
slope 0.519, intercept 1.874
x in 0..10:      condition number below 1e3: True
x in 1000..1010: condition number above 1e9: True
```

The answer is the same. The second table shows the cost of a bad choice. Shift
$x$ by 1000 and the two columns of $A$ become almost parallel. $A^T A$ is nearly
singular, and the solve loses digits. Subtract the mean of $x$ before you fit,
as `fit_line` does, or call `np.linalg.lstsq`. It works on $A$ directly and does
not square its condition number.

## What the tables show

- The least squares line has a closed form. It passes through the mean point.
- The error of the slope falls as $1 slash sqrt(N)$ and as the range of $x$
  grows.
- Divide the residual sum by $N$ minus the number of fitted parameters.
- Centre $x$ before you form $A^T A$, or use `np.linalg.lstsq`.
