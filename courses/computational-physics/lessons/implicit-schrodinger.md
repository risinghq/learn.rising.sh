# Quantum: an implicit time step

The `wave-packet` lesson steps the wave function forward with Fourier
transforms, which need a periodic box. Here we step on the grid itself. The
simplest rule fails even for a tiny time step. We see why, and we replace it
with one that keeps the norm exact for any step.

You need the matrix lesson. We use $ħ = m = 1$ and a grid of spacing $h$.

## Why the simple step fails

The Schrödinger equation is $i partial_t psi = H psi$. The explicit Euler step
is

$$
psi_(n+1) = (1 - i Delta t H) psi_n
$$

Each step multiplies the norm by $sqrt(1 + Delta t^2 E^2)$, where $E$ is an
eigenvalue of $H$. The norm grows at every step. The highest eigenvalue on a
grid is about $2 slash h^2$, so a fine grid makes the growth fast.

The code below runs a free packet to $T = 1$ with the explicit step and with the
Crank-Nicolson step of the next section. It prints the squared norm, the total
probability, which should stay 1.

```python playground
import numpy as np

N, h = 400, 0.1
x = (np.arange(N) - N // 2) * h
V = np.zeros(N)
off = -0.5 / h**2 * np.ones(N - 1)
H = np.diag(1 / h**2 + V) + np.diag(off, 1) + np.diag(off, -1)
I = np.eye(N)


def start():
    psi = np.exp(-(x**2) / 2 + 2j * x)
    return psi / np.sqrt((abs(psi) ** 2).sum())


def norm(psi):
    return (abs(psi) ** 2).sum()


print("   dt     steps   explicit norm   Crank-Nicolson norm")
for dt, steps in [(0.0005, 2000), (0.001, 1000), (0.005, 200), (0.02, 50)]:
    a = start()
    b = start()
    step = np.linalg.solve(I + 0.5j * dt * H, I - 0.5j * dt * H)
    for _ in range(steps):
        a = a - 1j * dt * (H @ a)
        b = step @ b
    na = f"{norm(a):.4f}" if norm(a) < 10 else "blew up"
    print(f"{dt:7.4f}  {steps:5d}   {na:>13}   {norm(b):.6f}")
```

```text
   dt     steps   explicit norm   Crank-Nicolson norm
 0.0005   2000          1.0036   1.000000
 0.0010   1000          1.0072   1.000000
 0.0050    200         blew up   1.000000
 0.0200     50         blew up   1.000000
```

The explicit norm grows with every step, and for a larger $Delta t$ the result
is meaningless. The Crank-Nicolson norm stays 1 to six digits.

## The Crank-Nicolson step

Average the Hamiltonian over the start and the end of the step:

$$
(1 + i Delta t H slash 2) psi_(n+1) = (1 - i Delta t H slash 2) psi_n
$$

The matrix on each side is a tridiagonal matrix. The step is a Cayley transform
of $H$. It is unitary, so $chevron.l psi | psi chevron.r$ stays exactly 1 for
any $Delta t$. Each step needs one linear solve. With a banded solver the cost
is proportional to the number of grid points.

```exercise
cn-step
```

## How accurate is it?

The norm is exact, but the packet still has an error in its phase. We follow a
packet that starts at $x = 2$ in the harmonic well $V = x^2 slash 2$. After half
a period, $t = pi$, the centre must be at $x = -2$. The matrix $H$ is small
enough to diagonalise, which gives the exact state on the grid. The error is the
length of the difference between the two vectors.

```python playground
import numpy as np

N, h = 400, 0.1
x = (np.arange(N) - N // 2) * h
V = 0.5 * x**2
off = -0.5 / h**2 * np.ones(N - 1)
H = np.diag(1 / h**2 + V) + np.diag(off, 1) + np.diag(off, -1)
I = np.eye(N)
psi0 = np.exp(-((x - 2) ** 2) / 2)
psi0 = psi0 / np.sqrt((abs(psi0) ** 2).sum())


def centre(psi):
    return (x * abs(psi) ** 2).sum()


levels, states = np.linalg.eigh(H)
exact = states @ (np.exp(-1j * np.pi * levels) * (states.T @ psi0))

print("steps    x(pi)    error")
for steps in [32, 64, 128]:
    dt = np.pi / steps
    step = np.linalg.solve(I + 0.5j * dt * H, I - 0.5j * dt * H)
    psi = psi0.copy()
    for _ in range(steps):
        psi = step @ psi
    print(f"{steps:5d}  {centre(psi):7.4f}  {np.linalg.norm(psi - exact):.4f}")
```

```text
steps    x(pi)    error
   32  -1.9859  0.1513
   64  -1.9983  0.0403
  128  -1.9996  0.0102
```

Halving $Delta t$ cuts the error by about four. The step is second order in
$Delta t$. A larger step is stable, but not accurate.

### Before you run it, guess

We take only three steps, so $Delta t$ is about 1. Does the Crank-Nicolson norm
stay 1? Does the packet end at $x = -2$?

1. Both hold.
2. The norm holds. The centre is wrong.
3. Neither holds.

<details data-answer="2">
<summary>Result</summary>

The answer is 2. The step is unitary for every $Delta t$, so the norm holds. The
phase error grows as $Delta t^2$ and a large step moves the packet at the wrong
rate: the centre ends at 0.72. Unitarity means stable. It does not mean correct.
</details>

**Calculate.** The explicit step multiplies the norm by $sqrt(1 + Delta t^2
E^2)$. For $E = 100$ and $Delta t = 0.01$, what is the growth per step?

<details data-kind="number" data-answer="1.41" data-rel=".02">
<summary>Answer</summary>

$Delta t E = 1$, so the factor is $sqrt(2) approx 1.41$ per step. After ten
steps the norm has grown by a factor of about 32.
</details>

## What the lessons show

- The explicit step is unstable for every $Delta t$. A finer grid makes it
  worse.
- Crank-Nicolson is unitary. The norm is exact and the scheme is stable.
- Its error is second order in $Delta t$.
- Stability and accuracy are separate. Choose the step from the accuracy you
  need.

## To go further

- The staggered leapfrog scheme in Landau and Páez (chapter 22) updates the real
  and imaginary parts in turn. It is explicit and cheap, and it is stable only
  for a small step.
- The split-step method splits $H$ into a kinetic and a potential part, and uses
  the FFT, as in the `wave-packet` lesson.
