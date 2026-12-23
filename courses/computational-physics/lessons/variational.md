# Quantum: the variational principle

The matrix method needs a grid. Sometimes we only want the ground-state energy
and a guess of the wave function. The variational principle gives that, and it
never goes below the truth.

You need the matrix lesson. We use $ħ = m = 1$.

## The principle

For any normalised trial function $psi$,

$$
E[psi] = chevron.l psi | H | psi chevron.r >= E_0
$$

The ground-state energy is a lower bound of every trial energy. A better guess
gives a lower number. We build a trial function with a parameter, minimise $E$
over it, and the minimum is our best estimate.

```exercise
rayleigh-quotient
```

## One parameter

The potential $V = x^4$ has no closed-form ground state. We try a Gaussian
$psi = e^(-alpha x^2)$ and compute $E(alpha)$ on a grid.

```python playground
import numpy as np

x = np.linspace(-8, 8, 4001)
dx = x[1] - x[0]


def energy(alpha):
    psi = np.exp(-alpha * x**2)
    psi = psi / np.sqrt((psi**2).sum() * dx)
    d2 = np.gradient(np.gradient(psi, dx), dx)
    kinetic = -0.5 * (psi * d2).sum() * dx
    potential = (x**4 * psi**2).sum() * dx
    return kinetic + potential


print("alpha     E(alpha)")
for a in [0.4, 0.7, 0.9, 1.1, 1.6]:
    print(f"{a:5.1f}  {energy(a):9.4f}")

lo, hi = 0.3, 2.0
g = (np.sqrt(5) - 1) / 2
for _ in range(60):
    a, b = hi - g * (hi - lo), lo + g * (hi - lo)
    if energy(a) < energy(b):
        hi = b
    else:
        lo = a
best = (lo + hi) / 2
print(f"\nbest alpha {best:.4f}, E = {energy(best):.4f}")
print(f"formula    {best / 2 + 3 / (16 * best**2):.4f}")
```

```text
alpha     E(alpha)
  0.4     1.3719
  0.7     0.7326
  0.9     0.6815
  1.1     0.7049
  1.6     0.8732

best alpha 0.9086, E = 0.6814
formula    0.6814
```

The curve has a minimum. A wide Gaussian ($alpha$ small) costs potential energy.
A narrow one ($alpha$ large) costs kinetic energy. The best is a compromise at
$alpha approx 0.91$. The formula $E = alpha slash 2 + 3 slash (16 alpha^2)$
agrees with the grid. The exact ground energy is 0.6680, so the best Gaussian is
about 2 percent above it, as the principle says.

## Many parameters

One parameter limits us. A linear combination of several basis functions has one
parameter per function. Minimising $E$ over the coefficients is a small
eigenvalue problem: this is the Rayleigh–Ritz method. We use the even harmonic
oscillator functions as the basis.

```python playground
import numpy as np

x = np.linspace(-9, 9, 3601)
dx = x[1] - x[0]


def oscillator_functions(count):
    phi = [np.pi**-0.25 * np.exp(-(x**2) / 2)]
    phi.append(np.sqrt(2) * x * phi[0])
    for n in range(1, count):
        phi.append(np.sqrt(2 / (n + 1)) * x * phi[n] - np.sqrt(n / (n + 1)) * phi[n - 1])
    return phi


def ground_energy(size):
    phi = oscillator_functions(2 * size)[::2]
    H = np.zeros((size, size))
    for k in range(size):
        for j in range(size):
            n = 2 * j
            op = -0.5 * (x**2 - (2 * n + 1)) * phi[j] + x**4 * phi[j]
            H[k, j] = (phi[k] * op).sum() * dx
    return np.linalg.eigvalsh(H)[0]


print("basis size   E0")
for size in [1, 2, 3, 4, 6, 8]:
    print(f"{size:6d}   {ground_energy(size):.4f}")

h = 0.02
g = np.arange(-8, 8 + h / 2, h)
off = -0.5 / h**2 * np.ones(len(g) - 1)
H = np.diag(1 / h**2 + g**4) + np.diag(off, 1) + np.diag(off, -1)
print(f"  grid   {np.linalg.eigvalsh(H)[0]:.4f}")
```

```text
basis size   E0
     1   1.0000
     2   0.6967
     3   0.6728
     4   0.6728
     6   0.6690
     8   0.6680
  grid   0.6679
```

Adding a basis function never raises the energy, and it converges from above to
0.6680. The grid gives 0.6679, just below: its error can have either sign. One
function is the plain oscillator ground state, with energy 1.0. Two functions
already give 0.697.

### Before you run it, guess

With a basis of $N$ functions, the lowest eigenvalue of the small matrix is
$E_0^((N))$. How does the second eigenvalue $E_1^((N))$ behave?

1. It is also an upper bound of the true $E_1$.
2. It can be below the true $E_1$.
3. It has no relation to $E_1$.

<details data-answer="1">
<summary>Result</summary>

The answer is 1. The eigenvalues of the projected matrix interlace those of $H$.
Each one is an upper bound of the true level of the same number.
</details>

**Calculate.** The Gaussian $psi = e^(-alpha x^2)$ has $chevron.l x^2
chevron.r = 1 slash (4 alpha)$ and kinetic energy $alpha slash 2$. For the
oscillator $V = x^2 slash 2$, find the best $alpha$.

<details data-kind="number" data-answer="0.5">
<summary>Answer</summary>

$E = alpha slash 2 + 1 slash (8 alpha)$. Setting the derivative to zero gives
$1/2 = 1 slash (8 alpha^2)$, so $alpha = 1/2$ and $E = 1/2$. The trial function
contains the exact ground state, so the bound is exact.
</details>

## What the lessons show

- $E[psi]$ is never below the ground energy.
- A parameter trades kinetic against potential energy, and the minimum is a
  compromise.
- More basis functions never raise the energy.
- The error of the energy is second order in the error of the wave function, so
  the energy is much better than the shape.
- The method gives the ground state. It gives an excited state only if the trial
  function is orthogonal to the lower ones.

## To go further

- A good basis for a molecule is built from atomic orbitals. That is the start
  of quantum chemistry.
