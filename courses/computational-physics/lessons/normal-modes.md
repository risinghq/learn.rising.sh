# Coupled oscillators and normal modes

One oscillator has one frequency. Two masses joined by a spring do not swing
independently: when one moves, it pulls the other. Yet the motion of the pair
still has a simple structure. It splits into a few patterns, called normal
modes, and each pattern oscillates alone at its own frequency. Finding them is
an eigenvalue problem. The same step appears later for molecules, crystals and
the Schrödinger equation.

You need RK4 and the damped oscillator lesson, and a first look at
`numpy.linalg`.

## A matrix for the force

Take three equal masses in a row. The outer two are tied to walls by springs of
stiffness $k$, and neighbouring masses are tied by springs of the same
stiffness. Call the displacements $x_1, x_2, x_3$. The force on mass 2 is

$$
m dot.double(x)_2 = -k (x_2 - x_1) - k (x_2 - x_3)
$$

and similarly for the others. All three equations fit in one line,

$$
dot.double(bold(x)) = - K bold(x), quad K = k / m mat(2, -1, 0; -1, 2, -1; 0, -1, 2)
$$

A normal mode is a vector $bold(v)$ for which all masses move together at one
frequency, $bold(x)(t) = bold(v) cos(omega t)$. Put that into the equation and
you get $K bold(v) = omega^2 bold(v)$. So $omega^2$ is an eigenvalue of $K$ and
$bold(v)$ is its eigenvector. The matrix $K$ is symmetric, so
`numpy.linalg.eigh` gives real eigenvalues and orthogonal eigenvectors.

### Before you run it, guess

What does the slowest mode look like?

1. The two outer masses move one way and the middle mass the other way.
2. The middle mass stays still.
3. All three masses move the same way, the middle one the most.

<details data-answer="3">
<summary>Result</summary>

The third. The lowest frequency, $0.77$, is the pattern that stretches the
springs the least: the whole chain sways together and the middle mass swings
farthest. The middle frequency, $1.41$, has the middle mass at rest and the
outer two in opposite directions. The highest frequency, $1.85$, alternates the
signs, so every spring is stretched as much as possible. The more the shape
changes sign, the higher the frequency.

</details>

```python playground
import numpy as np

k, m = 1.0, 1.0
K = np.array([[2 * k, -k, 0], [-k, 2 * k, -k], [0, -k, 2 * k]]) / m
w2, modes = np.linalg.eigh(K)
for w, v in zip(np.sqrt(w2), modes.T):
    v = v * np.sign(v[np.abs(v) > 1e-9][0])
    print(f"omega {w:.4f}  shape {np.round(v / abs(v).max(), 3)}")
```

```text
omega 0.7654  shape [0.707 1.    0.707]
omega 1.4142  shape [ 1. -0. -1.]
omega 1.8478  shape [ 0.707 -1.     0.707]
```

## Any motion is a sum of modes

The modes are orthogonal, so they form a basis. Any starting displacement
$bold(x)_0$ is a sum $sum_n a_n bold(v)_n$ with $a_n = bold(v)_n dot bold(x)_0$,
and each term then oscillates alone:

$$
bold(x)(t) = sum_n a_n bold(v)_n cos(omega_n t)
$$

This holds for a start at rest. It gives the position at any time without
stepping through time. We pluck mass 1 and check the sum against RK4:

```python playground
import numpy as np

K = np.array([[2.0, -1, 0], [-1, 2, -1], [0, -1, 2]])
w2, modes = np.linalg.eigh(K)
omega = np.sqrt(w2)

x0 = np.array([1.0, 0.0, 0.0])
amp = modes.T @ x0


def exact(t):
    return modes @ (amp * np.cos(omega * t))


def rk4(t_end, dt=0.001):
    x, v = x0.copy(), np.zeros(3)
    for _ in range(round(t_end / dt)):

        def acc(q):
            return -K @ q

        k1x, k1v = v, acc(x)
        k2x, k2v = v + dt / 2 * k1v, acc(x + dt / 2 * k1x)
        k3x, k3v = v + dt / 2 * k2v, acc(x + dt / 2 * k2x)
        k4x, k4v = v + dt * k3v, acc(x + dt * k3x)
        x = x + dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v = v + dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
    return x


t = 20.0
print("mode weights of a pluck on mass 1:", np.round(amp, 3))
print("by modes:", np.round(exact(t), 5))
print("by RK4:  ", np.round(rk4(t), 5))
```

```text
mode weights of a pluck on mass 1: [-0.5   -0.707  0.5  ]
by modes: [-0.54623 -0.58571  0.45372]
by RK4:   [-0.54623 -0.58571  0.45372]
```

The two lines agree to five decimals at $t = 20$, after thousands of RK4 steps.
The mode sum took one eigenvalue solve and no time stepping.

## Many masses

For $n$ masses the matrix is the same, with $2$ on the diagonal and $-1$ on the
two neighbouring diagonals. Its eigenvalues are known in closed form,

$$
omega_j = 2 sqrt(k / m) sin ((j pi) / (2 (n + 1))), quad j = 1, dots.h, n
$$

Build the matrix, take its eigenvalues, and take the square roots.

```exercise
chain-frequencies
```

Try your function with a large $n$, say 200. The lowest frequencies grow almost
linearly with $j$, like a string. The highest ones flatten out near $2
sqrt(k/m)$. The next lesson follows this to the limit of a crystal.

## What the tables show

- A coupled system has as many modes as masses.
- Each mode has a fixed shape and a fixed frequency. A mode never turns into
  another mode, as long as the force is linear.
- Mode shapes with more sign changes have higher frequencies.
- A diagonalisation answers a question about all times at once.

**Think.** You pluck mass 1 of the three-mass chain. Which modes do you excite,
and what does that say about how the energy moves?

<details data-kind="written" data-id="pluck-mass-1">
<summary>Answer</summary>

All three, with weights $-0.50$, $-0.71$ and $0.50$. Because the three
frequencies are not multiples of one another, the modes drift in and out of
phase. The energy does not stay on mass 1. It moves along the chain and comes
back only approximately. If the frequencies were exact multiples, the motion
would repeat exactly.

- All three modes are excited.
- The frequencies are not multiples, so the modes drift out of phase.
- The energy travels along the chain and returns only approximately.

</details>

**Think.** Now you pluck only the middle mass. Which mode stays silent, and how
could you know without a computer?

<details data-kind="written" data-id="pluck-middle">
<summary>Answer</summary>

The second, with frequency 1.41. In that mode the outer masses move in opposite
directions and the middle one stands still, so its weight, $bold(v)_2 dot
bold(x)_0$, is zero. Symmetry says the same: the pluck looks identical from both
ends, and that mode does not. A guitar works this way. Pluck a string at its
middle and every second overtone is missing.

- The second mode, the one with frequency 1.41.
- The middle mass does not move in it, so the overlap is zero.
- The pluck is symmetric and the mode is not.

</details>

## Summary

- Normal modes solve $K bold(v) = omega^2 bold(v)$. Frequencies are the square
  roots of the eigenvalues.
- A symmetric $K$ gives real frequencies and orthogonal modes.
- Any motion from rest is a sum of modes with weights $bold(v)_n dot bold(x)_0$.
- A linear chain has frequencies $2 sqrt(k/m) sin (j pi / (2(n+1)))$.

To go further on your own:

- Add a mass of a different size in the middle and see which modes localise.
- Give the chain a free end by changing one corner of the matrix.
