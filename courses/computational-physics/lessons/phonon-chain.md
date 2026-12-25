# A chain of atoms: phonons and bands

A crystal is a very large set of coupled oscillators. The normal modes of the
last lesson become waves that run through the lattice, called phonons. Their
frequency depends on the wavelength. That relation, the dispersion, sets the
speed of sound, the heat capacity and how light interacts with the solid.

You need the normal modes lesson.

## A ring of atoms

To avoid the ends, join the chain into a ring. Atom $n$ sits next to atoms $n -
1$ and $n + 1$, and the last one is next to the first. The matrix is the one of
the previous lesson with two extra corners. Every atom now looks the same, so
the modes should be waves $e^(i q n)$, with $q = 2 pi j slash N$. Put a wave
into the equation of motion and the frequency follows:

$$
omega(q) = 2 sqrt(k / m) |sin (q / 2)|
$$

We check this against a numerical diagonalisation of eight atoms:

```python playground
import numpy as np

n, k, m = 8, 1.0, 1.0
D = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)
D[0, -1] = D[-1, 0] = -1.0
D *= k / m
numeric = np.sort(np.sqrt(np.abs(np.linalg.eigvalsh(D))))

q = 2 * np.pi * np.arange(n) / n
formula = np.sort(2 * np.sqrt(k / m) * np.abs(np.sin(q / 2)))
print("numeric:", np.round(numeric, 4))
print("formula:", np.round(formula, 4))
print("formula matches:", np.allclose(numeric**2, formula**2))
print("sound speed from the first mode:", round(numeric[1] / (2 * np.pi / n), 4))
```

```text
numeric: [0.     0.7654 0.7654 1.4142 1.4142 1.8478 1.8478 2.    ]
formula: [0.     0.7654 0.7654 1.4142 1.4142 1.8478 1.8478 2.    ]
formula matches: True
sound speed from the first mode: 0.9745
```

The frequencies match the formula to rounding. Pairs appear because $q$ and $-q$
give the same frequency: one wave runs right and the other runs left.

### Before you run it, guess

For long waves, $q$ small, how does the frequency depend on $q$?

1. Like a sine. It never becomes a straight line.
2. It grows linearly, $omega = c q$.
3. It grows like $q^2$.

<details data-answer="2">
<summary>Result</summary>

The second. For small $q$, $sin (q/2) approx q/2$, so $omega approx sqrt(k/m)
q$. This is a sound wave with speed $c = sqrt(k/m)$ in these units, whatever the
wavelength. At large $q$ the curve bends over and the speed falls to zero at
$q = pi$. The code's first mode gives $0.97$ instead of $1$ because eight atoms
are not enough for a clean long-wave limit.

</details>

## Two kinds of atom

Now let the masses alternate, $m_1$ and $m_2$. The unit cell holds two atoms,
and each $q$ gives a $2 times 2$ problem:

$$
D(q) = mat(2k slash m_1, - k (1 + e^(-i q)) slash sqrt(m_1 m_2); "c.c.", 2k slash m_2)
$$

The lower-left entry is the complex conjugate of the upper-right one, so $D$ is
Hermitian. The two eigenvalues of $D$ give two frequencies at each $q$. The
lower one is the acoustic branch: neighbouring atoms swing together. The upper
one is the optical branch: neighbouring atoms swing against each other, as in an
ionic crystal that a light wave can drive.

```exercise
diatomic-bands
```

At the zone centre, $q = 0$, the acoustic branch is zero and the optical branch
is $sqrt(2k (1/m_1 + 1/m_2))$. At the zone edge, $q = pi$, each branch belongs
to one kind of atom alone.

```python playground
import numpy as np


def bands(q, k, m1, m2):
    off = -k * (1 + np.exp(-1j * q)) / np.sqrt(m1 * m2)
    D = np.array([[2 * k / m1, off], [np.conj(off), 2 * k / m2]])
    return np.sqrt(np.linalg.eigvalsh(D))


k, m1, m2 = 1.0, 1.0, 2.0
for name, q in (("zone centre", 0.0), ("zone edge", np.pi)):
    acoustic, optical = bands(q, k, m1, m2)
    print(f"{name:11s}  acoustic {acoustic:.4f}  optical {optical:.4f}")
print(f"gap at the edge: {bands(np.pi, k, m1, m2)[0]:.4f} to {bands(np.pi, k, m1, m2)[1]:.4f}")
print(f"sqrt(2k/m2) = {np.sqrt(2 * k / m2):.4f}, sqrt(2k/m1) = {np.sqrt(2 * k / m1):.4f}")
```

```text
zone centre  acoustic 0.0000  optical 1.7321
zone edge    acoustic 1.0000  optical 1.4142
gap at the edge: 1.0000 to 1.4142
sqrt(2k/m2) = 1.0000, sqrt(2k/m1) = 1.4142
```

At the edge the acoustic band tops out at $sqrt(2k/m_2)$, set by the heavy atom.
The optical band starts at $sqrt(2k/m_1)$, set by the light atom. Between them
lies a gap, $1.00$ to $1.41$ here. No wave of those frequencies runs through the
chain.

**Think.** Make the two masses equal. What happens to the gap, and how can there
still be two branches when all the atoms are the same?

<details data-kind="written" data-id="equal-masses">
<summary>Answer</summary>

The gap closes: both edges sit at $sqrt(2k / m)$. The two branches are the
single branch of the first section, folded in half. We still count two atoms per
cell, so the cell is twice as long as it needs to be and $q$ covers half the
range. The upper branch holds the short waves, up to $2 sqrt(k / m)$ at $q = 0$,
where neighbours move against each other. Nothing physical changed, only the
bookkeeping.

- The gap closes at $sqrt(2k / m)$.
- The two branches are one branch folded back.
- The fold comes from a cell twice as long as needed.

</details>

## What the tables show

- A periodic lattice has plane waves as modes, and $omega(q)$ is the whole
  answer.
- Long waves are sound. Their speed is the slope of $omega(q)$ at zero.
- Two atoms per cell give two branches, and a gap between them.
- The gap is why a chain with two kinds of atom can block some frequencies.

**Think.** A real crystal has about $10^23$ atoms. Why can we study one unit
cell and one value of $q$ at a time?

<details data-kind="written" data-id="one-cell">
<summary>Answer</summary>

The lattice repeats, so a mode is a wave times a pattern that repeats every
cell. Every cell moves the same way up to a phase $e^(i q n)$. That reduces an
$N times N$ problem to many small ones, one per $q$, each of the size of the
unit cell. Here it is $2 times 2$, however long the chain.

- The lattice repeats, so each cell moves the same way up to a phase.
- The $N times N$ problem splits into one small problem per $q$.
- Each small problem has the size of the unit cell.

</details>

## Summary

- A ring of identical atoms has modes $e^(i q n)$ and $omega = 2 sqrt(k/m) |sin
  (q/2)|$.
- Long waves are sound waves with speed $sqrt(k/m)$.
- Two atoms per cell give an acoustic and an optical branch from a $2 times 2$
  Hermitian matrix at each $q$.
- A gap opens between the branches at the zone edge.

To go further on your own:

- Plot both branches for $q$ from $0$ to $pi$.
- Add a third atom per cell and count the branches.
