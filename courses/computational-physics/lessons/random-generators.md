# Random number generators

Every Monte Carlo method in this course starts from a stream of numbers that
look random. A computer cannot make a random number. It makes a rule that
produces numbers we treat as random, and the rule can be bad. This lesson builds
the oldest generator, measures it, and shows how a famous one hid a pattern for
years.

You need loops and NumPy arrays. Nothing else.

## A rule that looks random

A linear congruential generator keeps one integer $x$. Each step replaces it:

$$
x_(n+1) = (a x_n + c) mod m
$$

The number we report is $u_n = x_n / m$, which lies in $[0, 1)$. The same seed
gives the same stream, which is what we want for a reproducible simulation.

```exercise
lcg
```

The state takes at most $m$ values. Once a value repeats, the whole stream
repeats. The stretch before that is the **period**, and it is at most $m$.

### Before you run it, guess

We run $x -> (5 x + 1) mod 16$ from the seed 1. A period of 16 would be the
longest possible. What do we get?

1. 16, every state is visited.
2. 8, half the states.
3. 4, the stream loops quickly.

<details data-answer="1">
<summary>Result</summary>

Option 1. For this choice of $a$ and $c$ every state is visited once before the
stream repeats. A bad choice, such as $a = 4$ or $c = 0$, gives a shorter loop.
The Hull–Dobell theorem lists the conditions for a full period.

</details>

```python playground
import numpy as np


def lcg(seed, a, c, m, n):
    out = np.empty(n)
    x = seed
    for i in range(n):
        x = (a * x + c) % m
        out[i] = x / m
    return out


good = lcg(1, 1103515245, 12345, 2**31, 30000)
bad = lcg(1, 65539, 0, 2**31, 30000)
tiny = lcg(1, 5, 1, 16, 40)

print("period of a = 5, c = 1, m = 16:", len(set(np.round(tiny * 16).astype(int))))
for name, u in (("good LCG", good), ("RANDU", bad)):
    mean = u.mean()
    corr = np.corrcoef(u[:-1], u[1:])[0, 1]
    print(f"{name:>9}  mean {mean:.3f}  lag-1 correlation {corr:+.3f}")
```

```text
period of a = 5, c = 1, m = 16: 16
 good LCG  mean 0.500  lag-1 correlation +0.002
    RANDU  mean 0.503  lag-1 correlation +0.003
```

The last two lines of the output compare two real generators over 30 000
numbers. Both have the mean 0.5 of a uniform stream and almost no correlation
between neighbours. Those two tests pass. They do not show that the stream is
random.

**Calculate.** A generator has $m = 2^(31)$. About how many numbers can it give
before it repeats? Is that enough for $10^(12)$ walkers with $10^3$ steps each?

<details data-kind="written" data-id="generator-period">
<summary>Answer</summary>

At most $2^(31) approx 2 times 10^9$. A run needs $10^(15)$ numbers, so the
stream would repeat half a million times over. Large runs need a longer period.
NumPy's default generator has a period of $2^(128)$.

- The period is at most $2^(31)$, about $2 times 10^9$.
- The run needs $10^(15)$ numbers, far more than the period.
- So it is not enough: the stream repeats and a longer period is needed.

</details>

## RANDU: a pattern in plain sight

IBM shipped RANDU in the 1960s with $a = 65539$, $c = 0$, $m = 2^(31)$. It
passed the mean and the correlation tests above. Its values obey

$$
x_(n+2) = 6 x_(n+1) - 9 x_n mod 2^(31)
$$

so $9 x_n - 6 x_(n+1) + x_(n+2)$ is an exact multiple of $2^(31)$. In unit
numbers, $9 u_n - 6 u_(n+1) + u_(n+2)$ is always a whole number.

```python playground
import numpy as np

n = 30000
x = 1
randu = np.empty(n)
for i in range(n):
    x = (65539 * x) % 2**31
    randu[i] = x / 2**31

rng = np.random.default_rng(1)
good = rng.random(n)


def distance_from_integer(u):
    s = 9 * u[:-2] - 6 * u[1:-1] + u[2:]
    return np.abs(s - np.round(s))


for name, u in (("RANDU", randu), ("numpy", good)):
    d = distance_from_integer(u)
    print(
        f"{name:>6}  largest distance of 9a - 6b + c from an integer {d.max():.3f}  mean {d.mean():.3f}"
    )
```

```text
 RANDU  largest distance of 9a - 6b + c from an integer 0.000  mean 0.000
 numpy  largest distance of 9a - 6b + c from an integer 0.500  mean 0.250
```

For a random stream the combination lands anywhere between whole numbers, with a
mean distance of 0.25. For RANDU it lands on a whole number every time. Three
consecutive values never fill the unit cube. They lie on 15 parallel planes.

<details>
<summary>Why only 15 planes?</summary>

Each $u$ lies in $[0, 1)$, so the combination lies between $-6$ and $10$. It is
an integer, so it takes one of the 15 values from $-5$ to $9$. Each value is one
plane in the cube.

</details>

A simulation that uses three RANDU numbers as a point in space samples only
those planes. Results from the 1960s and 1970s were affected.

## What to test

A generator has to pass tests that match its use. Four are cheap:

- Mean and variance of $u$: 0.5 and $1/12$.
- Correlation between $u_n$ and $u_(n+k)$ for small $k$.
- A histogram of pairs $(u_n, u_(n+1))$ in the unit square.
- A histogram of triples in the unit cube, as RANDU shows.

Use a tested generator, and seed it when you want a repeat.
`np.random.default_rng(seed)` does both. The sampling, random walk and
percolation lessons draw from it.

## What the tables show

- A linear congruential generator is one line, and the choice of $a$, $c$ and
  $m$ sets everything: the period and the hidden structure.
- A full period needs the right constants.
- The mean and the lag-1 correlation of RANDU look fine. The planes show up only
  in a test built to find them.
- Simulations should use a modern generator and a seed.
