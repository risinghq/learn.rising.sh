# Sampling from a distribution

A generator gives uniform numbers. Physics asks for other shapes: decay times
that fall off exponentially, velocities with a Gaussian spread, angles that
favour one direction. This lesson turns uniform numbers into any shape we need,
with three methods. Each has a case where it wins.

You need the random numbers lesson. We draw every $u$ from
`np.random.default_rng`.

## Invert the cumulative distribution

A density $p(t)$ has a cumulative distribution $F(t) = integral_(-infinity)^t
p(s) d s$, which rises from 0 to 1. If $u$ is uniform on $(0, 1)$, then $t =
F^(-1)(u)$ has the density $p$. The reason: $P(t < T) = P(u < F(T)) = F(T)$.

The decay time of a nucleus has $p(t) = e^(-t slash tau) slash tau$. Its
cumulative distribution is $F(t) = 1 - e^(-t slash tau)$, and the inverse is

$$
t = -tau ln(1 - u)
$$

We draw 200 000 decay times with $tau = 2$ and compare three numbers with the
exact ones.

```python playground
import numpy as np

rng = np.random.default_rng(7)
n = 200000
u = rng.random(n)
tau = 2.0
t = -tau * np.log(1 - u)

print(f"{'':>10} {'sample':>8} {'exact':>8}")
print(f"{'mean':>10} {t.mean():8.3f} {tau:8.3f}")
print(f"{'variance':>10} {t.var():8.3f} {tau**2:8.3f}")
print(f"{'P(t > 3)':>10} {(t > 3).mean():8.3f} {np.exp(-3 / tau):8.3f}")
```

```text
             sample    exact
      mean    1.998    2.000
  variance    3.950    4.000
  P(t > 3)    0.223    0.223
```

The sample matches the exact mean $tau$, the variance $tau^2$ and the tail
$e^(-3 slash tau)$.

**Calculate.** $1 - u$ is also uniform on $(0, 1)$. So $t = -tau ln u$ works.
Why do many codes write $ln(1 - u)$ anyway?

<details data-kind="written" data-id="why-log-one-minus-u">
<summary>Answer</summary>

`rng.random()` returns values in $[0, 1)$, which can be exactly 0. The log of 0
is minus infinity. $1 - u$ lies in $(0, 1]$, and its log is always finite.

- The generator can return exactly 0.
- The log of 0 is minus infinity.
- $1 - u$ lies in $(0, 1]$, so its log is always finite.

</details>

The method needs an inverse we can write down. For the Gaussian we cannot.

## Box–Muller: a Gaussian from two uniforms

The Gaussian integral is not invertible, but a pair of Gaussians is. Take two
independent standard normals $x$ and $y$. Their joint density is $e^(-(x^2 +
y^2) slash 2) slash 2 pi$, which depends only on the radius $r = sqrt(x^2 +
y^2)$. In polar form the angle is uniform on $[0, 2 pi)$, and $r^2$ is
exponential with mean 2. Inverting that exponential gives

$$
r = sqrt(-2 ln u_1), quad theta = 2 pi u_2, quad x = r cos theta, quad y = r sin theta
$$

```exercise
box-muller
```

We draw 200 000 pairs and check the moments and the correlation.

```python playground
import numpy as np

rng = np.random.default_rng(11)
n = 200000
u1, u2 = rng.random(n), rng.random(n)
r = np.sqrt(-2 * np.log(1 - u1))
x, y = r * np.cos(2 * np.pi * u2), r * np.sin(2 * np.pi * u2)

print(f"{'':>12} {'x':>8} {'y':>8} {'exact':>8}")
print(f"{'mean':>12} {x.mean() + 0.0:8.3f} {y.mean() + 0.0:8.3f} {0.0:8.3f}")
print(f"{'variance':>12} {x.var():8.3f} {y.var():8.3f} {1.0:8.3f}")
print(f"{'P(|x| < 1)':>12} {(abs(x) < 1).mean():8.3f} {(abs(y) < 1).mean():8.3f} {0.683:8.3f}")
print(f"{'corr(x, y)':>12} {np.corrcoef(x, y)[0, 1] + 0.0:8.3f}")
```

```text
                    x        y    exact
        mean    0.002    0.001    0.000
    variance    1.002    1.001    1.000
  P(|x| < 1)    0.682    0.684    0.683
  corr(x, y)    0.001
```

Both outputs have mean 0 and variance 1. The probability of falling within one
standard deviation is the textbook 0.683. The two outputs are uncorrelated, as a
pair of independent normals must be.

For a Gaussian with mean $mu$ and width $sigma$, use $mu + sigma x$.

## Rejection: when no inverse exists

Suppose the density is $p(x) = (1 + cos x) slash (2 pi)$ on $[-pi, pi]$, the
angle distribution of a scattering process. Its cumulative distribution has no
closed inverse. We use **rejection** instead:

1. Draw $x$ uniform on $[-pi, pi]$ and $y$ uniform on $[0, 1 slash pi]$.
2. Keep $x$ if $y < p(x)$. Otherwise throw both away.

The kept points are uniform under the curve, so their $x$ values follow $p$. The
box has area $2 pi times 1 slash pi = 2$, and the curve has area 1, so half the
draws are kept.

### Before you run it, guess

We keep drawing until we have 20 000 accepted values. What fraction of all draws
is accepted?

1. About 0.25.
2. About 0.5.
3. About 0.75.

<details data-answer="2">
<summary>Result</summary>

Option 2. The area under the density is 1 and the area of the box is 2, so half
of the points land under the curve.

</details>

```python playground
import numpy as np

rng = np.random.default_rng(5)


def pdf(x):
    return 0.5 * (1 + np.cos(x)) / np.pi


target = 20000
accepted = []
tried = 0
while len(accepted) < target:
    x = rng.uniform(-np.pi, np.pi)
    y = rng.uniform(0, 1 / np.pi)
    tried += 1
    if y < pdf(x):
        accepted.append(x)
x = np.array(accepted)
print(f"efficiency {target / tried:.3f}  (expected {1 / 2:.3f})")
print(f"variance {x.var():.3f}  exact {np.pi**2 / 3 - 2:.3f}")
print(f"P(|x| < 1) {(abs(x) < 1).mean():.3f}  exact {(2 + 2 * np.sin(1)) / (2 * np.pi):.3f}")
```

```text
efficiency 0.502  (expected 0.500)
variance 1.286  exact 1.290
P(|x| < 1) 0.587  exact 0.586
```

The sample variance and the probability inside $|x| < 1$ match the exact values
$pi^2 slash 3 - 2$ and $(1 + sin 1) slash pi$ to within 1 percent.

The efficiency is the ratio of the two areas. A tight box wastes little. A
peaked density in a wide box wastes almost every draw, and then we choose a
better envelope or return to inversion.

## What the tables show

- Inversion is exact and wastes no draw, but needs $F^(-1)$ in closed form.
- Box–Muller trades two uniforms for two Gaussians. The inversion happens in
  polar coordinates, where the integral is easy.
- Rejection works for any density we can evaluate, and its cost is the fraction
  of draws thrown away.
- Check a sampler by comparing its mean, variance and one tail probability with
  exact values, as the tables do.
