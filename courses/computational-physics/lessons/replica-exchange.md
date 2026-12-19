# Replica exchange

A walker on a rough landscape is stuck at low temperature and wanders at high
temperature. We would like both. Replica exchange runs one copy of the system at
each of several temperatures and lets neighbours swap. A configuration that is
trapped cold can warm up, cross a barrier and return.

You need the Metropolis rule from the Ising chain lesson. The system here is one
particle in the double well $V(x) = (x^2 - 1)^2$. It has two minima at $x =
plus.minus 1$ and a barrier of height 1 between them.

## When to swap

Copy $a$ has energy $E_a$ at $k T_a$. Copy $b$ has $E_b$ at $k T_b$. Swapping
their configurations is a Metropolis move on the pair. It is accepted with
probability $min(1, exp[(beta_a - beta_b)(E_a - E_b)])$, where $beta = 1 slash
(k T)$. A colder copy with the higher energy always swaps.

```exercise
swap-accept
```

Only neighbours swap. Far apart temperatures have too different energies, and
nearly every swap fails. The temperatures must be close enough for the
distributions of energy to overlap.

## The double well

Five copies run at $k T = 0.04, 0.08, 0.16, 0.32, 0.64$. Every copy starts in
the left well. Each move is a step of at most 0.3. Every 10 steps, we try the
swaps of alternate neighbouring pairs. We follow the coldest copy for 100000
steps.

```python playground
import numpy as np


def energy(x):
    return (x * x - 1) ** 2


def run(kTs, swap, steps, seed):
    rng = np.random.default_rng(seed)
    kTs = np.array(kTs)
    x = np.full(len(kTs), -1.0)
    cold_left = 0
    swaps = 0
    tries = 0
    for step in range(steps):
        trial = x + rng.uniform(-0.3, 0.3, len(x))
        delta = energy(trial) - energy(x)
        take = rng.random(len(x)) < np.exp(np.minimum(0.0, -delta / kTs))
        x = np.where(take, trial, x)
        if swap and step % 10 == 0:
            for m in range(step // 10 % 2, len(x) - 1, 2):
                arg = (1 / kTs[m] - 1 / kTs[m + 1]) * (energy(x[m]) - energy(x[m + 1]))
                tries += 1
                if rng.random() < np.exp(min(0.0, arg)):
                    x[m], x[m + 1] = x[m + 1], x[m]
                    swaps += 1
        cold_left += x[0] < 0
    return cold_left / steps, swaps / max(tries, 1)


kTs = [0.04, 0.08, 0.16, 0.32, 0.64]
alone, _ = run(kTs[:1], False, 100000, 1)
mixed, rate = run(kTs, True, 100000, 1)
print("coldest chain alone never leaves its well:", alone == 1.0)
print("with exchange it spends 35-65 percent of the time on the left:", 0.35 < mixed < 0.65)
print("most swaps are accepted:", rate > 0.5)
```

```text
coldest chain alone never leaves its well: True
with exchange it spends 35-65 percent of the time on the left: True
most swaps are accepted: True
```

Alone, the coldest copy has a barrier of 25 $k T$. It never crosses in 100000
steps. With exchange, the cold slot is filled by a copy that last saw the hot
temperature. It spends about half of its time in each well, which is the exact
answer for a symmetric potential.

### Before you run it, guess

We space the temperatures twice as far apart in $beta$, with three copies at $k
T = 0.04, 0.16, 0.64$. What happens to the swap acceptance?

1. It rises, because the copies differ more.
2. It falls, because their energies overlap less.
3. It stays the same.

<details data-answer="2">
<summary>Result</summary>

Option 2. A swap is likely when the energy of the colder copy is often above the
energy of the hotter one. Far apart temperatures have energy distributions that
barely overlap, so the colder copy almost never holds the higher energy. The
ladder must be dense enough that neighbours still overlap.

</details>

**Calculate.** Energy fluctuations at fixed $k T$ scale with the heat capacity,
so the temperatures should be about $Delta beta tilde 1 slash sqrt(N)$ apart.
For a system of $N = 100$ particles, how many copies cover $beta$ from 1 to 2?

<details data-kind="number" data-answer="10">
<summary>Answer</summary>

$Delta beta tilde 1 slash sqrt(100) = 0.1$. Covering 1 to 2 takes about $1 slash
0.1 = 10$ copies. A bigger system needs more of them, as $sqrt(N)$.

</details>

## What the table shows

- A swap is a Metropolis move on a pair of copies.
- The acceptance depends on the gap in $beta$ and the gap in energy. A close
  ladder has a high rate, and the run reports most swaps accepted.
- A cold chain alone is trapped. With the ladder it visits both wells.

## To go further

Annealing lowers the temperature once. Replica exchange keeps all of the
temperatures and samples the equilibrium at each. Both work because the energy
landscape is the same at every $k T$. The next lesson changes the target: it
estimates the density of states and gets every temperature from one run.
