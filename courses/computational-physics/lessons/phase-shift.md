# Quantum: scattering and the phase shift

The lessons so far found bound states, which have discrete energies. A particle
with positive energy is free far away. The potential changes only the phase of
the wave. That phase is the phase shift, and it gives the cross section.

You need the shooting lesson. We use $ħ = m = 1$ and the $s$ wave, $l = 0$.

## The phase shift

Write $psi = u(r) slash r$. For $l = 0$,

$$
-1/2 u'' + V u = E u, quad E = k^2 slash 2
$$

Outside the potential, $r > a$, the solution is

$$
u(r) prop sin(k r + delta)
$$

The number $delta$ is the phase shift. We integrate $u$ outward from $r = 0$
with Numerov, as in the shooting lesson, to two radii $r_1$ and $r_2$ outside
the well. The ratio $R = u(r_1) slash u(r_2)$ fixes $delta$. With $A = k r_1$
and $B = k r_2$,

$$
tan delta = (R sin B - sin A) / (cos A - R cos B)
$$

```exercise
phase-shift
```

## A square well

For a square well of depth $V_0$ and radius $a$ the phase shift is known in
closed form. The code compares the Numerov result with it. The last column is
the $s$-wave cross-section factor $sin^2 delta$. The cross section is $sigma = 4
pi sin^2 delta slash k^2$.

```python playground
import numpy as np

a, V0, h = 2.0, 1.0, 0.002
r1, r2 = 6.0, 7.0


def delta(k):
    n = int(round(r2 / h)) + 1
    r = np.arange(n) * h
    q = np.where(r < a, k**2 + 2 * V0, k**2)
    u = np.zeros(n)
    u[1] = h
    for i in range(1, n - 1):
        u[i + 1] = (
            2 * (1 - 5 * h**2 * q[i] / 12) * u[i] - (1 + h**2 * q[i - 1] / 12) * u[i - 1]
        ) / (1 + h**2 * q[i + 1] / 12)
    i1, i2 = int(round(r1 / h)), int(round(r2 / h))
    R = u[i1] / u[i2]
    A, B = k * r1, k * r2
    return np.arctan((R * np.sin(B) - np.sin(A)) / (np.cos(A) - R * np.cos(B)))


def exact(k):
    kap = np.sqrt(k**2 + 2 * V0)
    return np.arctan(k * np.tan(kap * a) / kap) - k * a


print("   k    numeric    exact   sin^2")
for k in [0.2, 0.5, 0.8, 1.0, 1.5]:
    d, e = delta(k), exact(k)
    e = (e + np.pi / 2) % np.pi - np.pi / 2
    print(f"{k:5.2f}  {d:8.4f}  {e:8.4f}  {np.sin(d) ** 2:6.3f}")
```

```text
   k    numeric    exact   sin^2
 0.20   -0.4410   -0.4410   0.182
 0.50   -1.0475   -1.0475   0.750
 0.80   -1.5467   -1.5467   0.999
 1.00    1.3321    1.3322   0.944
 1.50    0.9686    0.9693   0.679
```

The two phase shifts agree to three digits. At $k = 0.8$ the value $sin^2 delta$
is almost 1. The cross section is as large as the $s$ wave can give. It is not a
resonance: there $delta$ would rise with $k$, and here it falls.

## The scattering length

At low energy the phase shift goes to zero in proportion to $k$:

$$
delta approx -k a_s
$$

The length $a_s$ is the scattering length, and the cross section tends to $4 pi
a_s^2$. For the square well,

$$
a_s = a (1 - tan(kappa_0 a) slash (kappa_0 a)), quad kappa_0 = sqrt(2 V_0)
$$

The scattering length depends on the depth in a sharp way. It diverges when the
well just binds a new state, and it is zero when $tan(kappa_0 a) = kappa_0 a$.

The code takes two wells with $a = 2$. The depth $V_0 = 1$ has a large $a_s$.
The depth $V_0 = 2.52$ has $a_s approx 0$.

### Before you run it, guess

We raise $V_0$ from 1.00 to 2.52. Will the low-energy cross section be smaller
or larger? How many bound states does the 2.52 well have?

1. Larger, and one bound state.
2. Smaller, and one bound state.
3. Smaller, and two bound states.

<details data-answer="2">
<summary>Result</summary>

The answer is 2. A bound state exists when $kappa_0 a > pi slash 2$, and a
second one when $kappa_0 a > 3 pi slash 2$. For $V_0 = 2.52$, $kappa_0 a approx
4.49$, which is below $3 pi slash 2 approx 4.71$. So there is one bound state.
The cross section drops because the phase shift passes through $pi$ at low $k$,
and $sin^2 delta$ is zero there.
</details>

```python playground
import numpy as np

a, h = 2.0, 0.002
r1, r2 = 6.0, 7.0


def delta(k, V0):
    n = int(round(r2 / h)) + 1
    r = np.arange(n) * h
    q = np.where(r < a, k**2 + 2 * V0, k**2)
    u = np.zeros(n)
    u[1] = h
    for i in range(1, n - 1):
        u[i + 1] = (
            2 * (1 - 5 * h**2 * q[i] / 12) * u[i] - (1 + h**2 * q[i - 1] / 12) * u[i - 1]
        ) / (1 + h**2 * q[i + 1] / 12)
    i1, i2 = int(round(r1 / h)), int(round(r2 / h))
    R = u[i1] / u[i2]
    A, B = k * r1, k * r2
    return np.arctan((R * np.sin(B) - np.sin(A)) / (np.cos(A) - R * np.cos(B)))


def cross_section(k, V0):
    return 4 * np.pi * np.sin(delta(k, V0)) ** 2 / k**2


def scattering_length(V0):
    kappa = np.sqrt(2 * V0)
    return a * (1 - np.tan(kappa * a) / (kappa * a))


print("   V0   a_s (exact)   sigma(k=0.05)   4 pi a_s^2")
for V0 in [1.0, 2.52]:
    s = scattering_length(V0)
    print(f"{V0:5.2f}  {s:10.2f}  {cross_section(0.05, V0):13.1f}  {4 * np.pi * s**2:10.1f}")

print()
print("    k    sigma(V0=1.00)  sigma(V0=2.52)")
for k in [0.05, 0.2, 0.4, 0.6, 1.0, 1.4]:
    print(f"{k:5.2f}  {cross_section(k, 1.0):13.2f}  {cross_section(k, 2.52):14.1f}")
```

```text
   V0   a_s (exact)   sigma(k=0.05)   4 pi a_s^2
 1.00        2.23           62.1        62.4
 2.52        0.03            0.0         0.0

    k    sigma(V0=1.00)  sigma(V0=2.52)
 0.05          62.10             0.0
 0.20          57.24             0.0
 0.40          44.78             0.2
 0.60          30.94             0.5
 1.00          11.86             0.0
 1.40           4.57             0.7
```

At low $k$ the well with $V_0 = 1$ gives $sigma$ close to $4 pi a_s^2$, a cross
section of 62. The well with $V_0 = 2.52$ has no low-energy scattering: $sigma$
is nearly zero, though the potential is strong. The wave goes through as if the
well were not there.

This is the Ramsauer-Townsend effect. Slow electrons pass through the noble
gases with almost no scattering. A well with one bound state and the right depth
acts the same way.

**Calculate.** A well gives $a_s = 3$ at low energy. What is the cross section?

<details data-kind="number" data-answer="113" data-rel=".02">
<summary>Answer</summary>

$sigma = 4 pi a_s^2 = 36 pi approx 113$.
</details>

## What the lessons show

- Outside the potential, $u prop sin(k r + delta)$. The potential only moves the
  phase.
- Two points outside the well fix $delta$.
- At low energy $sigma$ tends to $4 pi a_s^2$.
- A deeper well does not always scatter more. A well with $a_s = 0$ is
  transparent at low $k$.
- By Levinson's theorem, $delta(0) - delta(infinity) = n pi$ for $n$ bound
  states.

## To go further

- Landau and Páez (chapter 26) solve the scattering problem in momentum space
  with the Lippmann-Schwinger equation, and handle a delta-shell potential. It
  needs a principal-value integral.
- For $l > 0$ the same method works with the centrifugal term added to $V$.
