# Quantum: wave packets

Levels are stationary. A particle that moves is a wave packet: a sum of many
waves with a spread of wavelengths. We follow it by solving the time-dependent
Schrödinger equation, in units where $ħ = m = 1$:

$$
i partial_t psi = (-1/2 partial_x^2 + V(x)) psi
$$

You need the finite-well lesson and the Fourier lesson.

## Splitting the step

Over a short time $Delta t$, the evolution is $e^(-i H Delta t)$ with $H = T +
V$. The kinetic part is simple in Fourier space, where it multiplies each mode
by a phase. The potential part is simple in real space, where it multiplies each
point by a phase. The two do not commute, so we alternate them. The symmetric
split

$$
e^(-i H Delta t) approx e^(-i V Delta t / 2) e^(-i T Delta t) e^(-i V Delta t / 2)
$$

has an error of order $Delta t^3$ per step. Each factor has modulus one, so the
norm of $psi$ stays exact.

```exercise
split-step
```

## A free packet spreads

A packet that starts as a Gaussian of width $sigma_0$ contains a spread of
momenta, and the fast parts outrun the slow ones. The width grows as

$$
sigma(t) = sigma_0 sqrt(1 + (t / (2 sigma_0^2))^2)
$$

The width is the standard deviation of $|psi|^2$:

```exercise
packet-width
```

Run the packet with $V = 0$ and compare the numbers with the formula:

```python playground
import numpy as np

N, L = 1024, 120.0
x = (np.arange(N) - N // 2) * (L / N)
dx = L / N
k = 2 * np.pi * np.fft.fftfreq(N, d=dx)


def split_step(psi, V, dt):
    psi = psi * np.exp(-0.5j * V * dt)
    psi = np.fft.ifft(np.exp(-0.5j * k**2 * dt) * np.fft.fft(psi))
    return psi * np.exp(-0.5j * V * dt)


def width(psi):
    p = np.abs(psi) ** 2
    p = p / p.sum()
    mean = (x * p).sum()
    return np.sqrt(((x - mean) ** 2 * p).sum())


sigma0, dt = 1.0, 0.01
psi = np.exp(-(x**2) / (4 * sigma0**2)).astype(complex)
V = np.zeros(N)
print("   t    numeric   exact")
t = 0.0
for target in [0, 2, 4, 8, 16]:
    while t < target - 1e-9:
        psi = split_step(psi, V, dt)
        t += dt
    exact = sigma0 * np.sqrt(1 + (t / (2 * sigma0**2)) ** 2)
    print(f"{t:5.1f}  {width(psi):8.4f}  {exact:8.4f}")
```

```text
   t    numeric   exact
  0.0    1.0000    1.0000
  2.0    1.4142    1.4142
  4.0    2.2361    2.2361
  8.0    4.1231    4.1231
 16.0    8.0623    8.0623
```

The two columns agree to four digits, up to $t = 16$, where the packet is eight
times wider than at the start. The same law makes a narrow packet spread faster.

```figure
packet-spread
```

## Tunnelling

Send a packet at a barrier of height $V_0 = 6$ with a mean energy of $E = 4.5$,
below the top. Classically the particle bounces back. The wave does not:

```python playground
import numpy as np

N, L = 2048, 200.0
x = (np.arange(N) - N // 2) * (L / N)
dx = L / N
k = 2 * np.pi * np.fft.fftfreq(N, d=dx)


def split_step(psi, V, dt):
    psi = psi * np.exp(-0.5j * V * dt)
    psi = np.fft.ifft(np.exp(-0.5j * k**2 * dt) * np.fft.fft(psi))
    return psi * np.exp(-0.5j * V * dt)


V0, a, k0, sigma0, dt = 6.0, 11 * dx, 3.0, 4.0, 0.005
V = np.where(np.abs(x) < a / 2, V0, 0.0)
psi = np.exp(-((x + 30) ** 2) / (4 * sigma0**2) + 1j * k0 * x)
psi = psi / np.sqrt((np.abs(psi) ** 2).sum() * dx)

for _ in range(int(25 / dt)):
    psi = split_step(psi, V, dt)

p = np.abs(psi) ** 2 * dx
E = k0**2 / 2
kappa = np.sqrt(2 * (V0 - E))
T = 1 / (1 + V0**2 * np.sinh(kappa * a) ** 2 / (4 * E * (V0 - E)))
print(f"reflected   {p[x < 0].sum():.4f}")
print(f"transmitted {p[x > 0].sum():.4f}")
print(f"plane wave  {T:.4f}")
```

```text
reflected   0.9264
transmitted 0.0736
plane wave  0.0709
```

About 7 percent of the probability appears on the far side. The plane-wave
formula gives 7.1 percent for the mean energy. The packet gets a little more
because it holds a spread of energies. The transmission rises faster and faster
with $E$, so the fast part gains more than the slow part loses.

**Calculate.** The barrier above is $a = 1.074$ wide and $kappa = sqrt(3)$. What
does the plane-wave formula give for a barrier twice as wide?

<details data-kind="number" data-answer="0.00176" data-rel=".05">
<summary>Answer</summary>

About 0.0018, forty times less for twice the width. For a thick barrier $sinh^2
(kappa a) approx e^(2 kappa a) / 4$, so each extra length $a$ multiplies the
transmission by $e^(-2 kappa a) approx 0.024$. This is why a tunnelling
microscope can feel the height of a single atom. A packet gets more through than
the formula says, because a thick barrier lets its fastest waves pass far more
easily than its average ones.

</details>

## Summary

- Alternate the potential and kinetic halves: real space for $V$, Fourier space
  for $T$.
- The scheme keeps the norm exactly and has error $Delta t^3$ per step.
- A free packet spreads as $sigma_0 sqrt(1 + (t / (2 sigma_0^2))^2)$.
- A packet tunnels through a barrier higher than its mean energy.

## To go further

Landau, Páez and Bordeianu, chapter 22 (quantum packets), integrates the same
equation on a grid and shows the packet hitting a barrier and a well.
