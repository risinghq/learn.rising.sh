# Poisson's equation with charges

Laplace's equation describes a region with no charge, and the edges carry the
problem. Put charges inside the region and the equation gains a source. This
lesson solves it on a periodic grid in a single pass, with no sweeps, by turning
the derivatives into multiplications.

You need the Laplace lesson and the FFT from the Fourier unit.

## A source on the right-hand side

Poisson's equation sets the laplacian of the potential $phi$ equal to minus the
charge density $rho$:

$$
nabla^2 phi = -rho
$$

The Laplace lesson relaxed a plate by replacing each point with the mean of its
neighbours. With a source, each point is the neighbour mean plus a share of
$rho$. Relaxation still works, and it is slow, as the table below shows. The FFT
removes the loop.

## Derivatives become multiplications

On a periodic grid, every function is a sum of waves $e^(i k x)$. The five-point
difference of a wave is the wave times a number:

$$
phi_(j+1) + phi_(j-1) - 2 phi_j = -(2 - 2 cos k) phi_j
$$

In two dimensions the laplacian multiplies each mode by $-[(2 - 2 cos k_x) +
(2 - 2 cos k_y)]$. So we transform $rho$, divide each mode by that number, and
transform back:

$$
hat(phi) = hat(rho) / ((2 - 2 cos k_x) + (2 - 2 cos k_y))
$$

The number in the denominator is not $k_x^2 + k_y^2$. That is what the
continuous laplacian would give. The grid has its own laplacian, so it has its
own symbol.

```exercise
poisson-fft
```

### Before you run it, guess

We place a charge $+1$ and a charge $-1$ on a 64-by-64 grid and solve with each
denominator. Then we apply the five-point laplacian to the answer and compare it
with $-rho$. Which solver leaves a residual?

1. Both leave a residual of about the same size.
2. Only the continuous $k^2$ leaves a residual.
3. Neither leaves a residual.

<details data-answer="2">
<summary>Result</summary>

Option 2. The difference symbol solves the grid's own equation, so the residual
is rounding error. The continuous $k^2$ solves a slightly different equation,
and it is wrong by 0.3 next to a unit charge. The error is small for long waves
and large for waves of a few grid spacings, where $2 - 2 cos k$ and $k^2$ part
ways.

</details>

```python playground
import numpy as np


def poisson_fft(rho, exact=True):
    ny, nx = rho.shape
    ky = 2 * np.pi * np.fft.fftfreq(ny)
    kx = 2 * np.pi * np.fft.fftfreq(nx)
    if exact:
        k2 = (2 - 2 * np.cos(kx))[None, :] + (2 - 2 * np.cos(ky))[:, None]
    else:
        k2 = (kx**2)[None, :] + (ky**2)[:, None]
    k2[0, 0] = 1.0
    phat = np.fft.fft2(rho - rho.mean()) / k2
    phat[0, 0] = 0.0
    return np.fft.ifft2(phat).real


def laplacian(phi):
    return (
        np.roll(phi, 1, 0)
        + np.roll(phi, -1, 0)
        + np.roll(phi, 1, 1)
        + np.roll(phi, -1, 1)
        - 4 * phi
    )


rho = np.zeros((64, 64))
rho[32, 20] = 1.0
rho[32, 44] = -1.0
for name, exact in [("difference symbol", True), ("continuous k squared", False)]:
    phi = poisson_fft(rho, exact)
    residual = np.abs(laplacian(phi) + rho).max()
    shown = "< 1e-12" if residual < 1e-12 else f"{residual:.3f}"
    print(f"{name:21s} residual {shown}")
phi = poisson_fft(rho)
midway = "0" if abs(phi[32, 32]) < 1e-12 else f"{phi[32, 32]:.3f}"
print(f"potential at +1: {phi[32, 20]:.3f}   at -1: {phi[32, 44]:.3f}   midway: {midway}")
```

```text
difference symbol     residual < 1e-12
continuous k squared  residual 0.303
potential at +1: 0.725   at -1: -0.725   midway: 0
```

The potential is $+0.725$ at the positive charge, $-0.725$ at the negative
charge, and zero halfway between. It is the field of a dipole.

## The zero mode

The mode with $k_x = k_y = 0$ has $2 - 2 cos k = 0$ in the denominator. We
cannot divide by it. The cause is physical, not numerical. On a periodic grid,
adding a constant to $phi$ changes nothing, so $phi$ is only defined up to a
constant. And the laplacian of any periodic function sums to zero, so the charge
must sum to zero too. A box with a net charge has no solution.

We handle both facts the same way. We subtract the mean of $rho$, which is a
uniform background of opposite charge, and we set the zero mode of $phi$ to
zero.

## Charges in two dimensions

A single charge in a periodic box, with its neutralising background, shows the
shape of the potential. In two dimensions a point charge makes a logarithmic
potential, not $1/r$:

$$
phi(r) = -1/(2 pi) ln r
$$

Doubling the size of the box should therefore raise the potential at the charge,
measured from the far corner, by $ln 2 / (2 pi)$.

```python playground
import numpy as np


def poisson_fft(rho):
    ny, nx = rho.shape
    ky = 2 * np.pi * np.fft.fftfreq(ny)
    kx = 2 * np.pi * np.fft.fftfreq(nx)
    k2 = (2 - 2 * np.cos(kx))[None, :] + (2 - 2 * np.cos(ky))[:, None]
    k2[0, 0] = 1.0
    phat = np.fft.fft2(rho - rho.mean()) / k2
    phat[0, 0] = 0.0
    return np.fft.ifft2(phat).real


print(f"{'grid':>6} {'phi at the charge':>18} {'step per doubling':>18}")
previous = None
for n in (32, 64, 128, 256, 512):
    rho = np.zeros((n, n))
    rho[0, 0] = 1.0
    phi = poisson_fft(rho)
    value = phi[0, 0] - phi[n // 2, n // 2]
    step = "" if previous is None else f"{value - previous:.4f}"
    print(f"{n:>6} {value:>18.4f} {step:>18}")
    previous = value
print(f"ln(2) / (2 pi) = {np.log(2) / (2 * np.pi):.4f}")
```

```text
  grid  phi at the charge  step per doubling
    32             0.6556
    64             0.7659             0.1102
   128             0.8762             0.1103
   256             0.9865             0.1103
   512             1.0968             0.1103
ln(2) / (2 pi) = 0.1103
```

**Calculate.** The potential at the charge is 0.6556 on the 32-point grid. What
does the pattern predict for a 1024-point grid?

<details data-kind="number" data-answer="1.207" data-rel=".01">
<summary>Answer</summary>

Going from 32 to 1024 is five doublings, so add $5 times 0.1103 = 0.5515$. The
prediction is about $1.207$. The potential at the charge grows without bound as
the box grows, because the potential of a point charge in two dimensions is a
logarithm, which never levels off with distance.

</details>

## Relaxation against one transform

How many Jacobi sweeps does it take to match the FFT answer to one part in
$10^4$ of the largest potential? We use the same dipole in boxes of 8, 16 and 32
points.

```python playground
import numpy as np


def poisson_fft(rho):
    ny, nx = rho.shape
    ky = 2 * np.pi * np.fft.fftfreq(ny)
    kx = 2 * np.pi * np.fft.fftfreq(nx)
    k2 = (2 - 2 * np.cos(kx))[None, :] + (2 - 2 * np.cos(ky))[:, None]
    k2[0, 0] = 1.0
    phat = np.fft.fft2(rho - rho.mean()) / k2
    phat[0, 0] = 0.0
    return np.fft.ifft2(phat).real


def jacobi_sweeps(rho, target, tol):
    phi = np.zeros_like(rho)
    sweeps = 0
    while np.abs(phi - target).max() > tol:
        phi = (
            np.roll(phi, 1, 0)
            + np.roll(phi, -1, 0)
            + np.roll(phi, 1, 1)
            + np.roll(phi, -1, 1)
            + rho
        ) / 4
        phi -= phi.mean()
        sweeps += 1
    return sweeps


print(f"{'grid':>6} {'Jacobi sweeps':>14} {'sweeps / N^2':>13}")
for n in (8, 16, 32):
    rho = np.zeros((n, n))
    rho[n // 2, n // 4] = 1.0
    rho[n // 2, 3 * n // 4] = -1.0
    target = poisson_fft(rho)
    sweeps = jacobi_sweeps(rho, target, 1e-4 * np.abs(target).max())
    print(f"{n:>6} {sweeps:>14} {sweeps / n**2:>13.2f}")
```

```text
  grid  Jacobi sweeps  sweeps / N^2
     8             51          0.80
    16            197          0.77
    32            767          0.75
```

Each doubling of the grid multiplies the sweeps by four. The count grows as
$N^2$, and each sweep costs $N^2$ operations, so Jacobi costs of order $N^4$.
The FFT solver costs of order $N^2 log N$. At a grid of 32 points that is
already 767 sweeps against two transforms.

## What the tables show

- The laplacian is a multiplication in Fourier space, once the grid is periodic.
- Use the grid's own symbol, $2 - 2 cos k$. The continuous $k^2$ leaves a
  residual.
- The zero mode has no solution unless the net charge is zero. Subtract the
  mean.
- A 2-D point charge gives a logarithmic potential, $ln 2 / (2 pi)$ per
  doubling.
- Jacobi needs about $0.75 N^2$ sweeps. The FFT needs one solve.
