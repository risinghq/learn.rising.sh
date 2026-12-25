# The Ising chain: a magnet you can count

A magnet is a huge number of tiny arrows. Each one wants to line up with its
neighbours. Heat shakes them out of line. The Ising model keeps only this: each
arrow, or spin, is $+1$ or $-1$, and only neighbours interact. It is the
simplest model that shows how a crowd of simple parts has a temperature.

A chain of spins is small enough to solve on paper. That gives us something to
check the simulation against. The method is the Metropolis algorithm, and the
same few lines run the whole rest of statistical mechanics.

You need the Monte Carlo lesson, for sampling with a seeded generator.

## Energy of a ring

Put $N$ spins $s_i = plus.minus 1$ on a ring, so the last is a neighbour of the
first. A neighbouring pair with equal spins lowers the energy by $J$. A pair
with unequal spins raises it by $J$:

$$
E = -J sum_(i=1)^N s_i s_(i+1)
$$

The ring has no ends, so every spin has two neighbours.

```exercise
chain-energy
```

A flip of one spin changes only the two bonds that touch it. The cost is

$$
Delta E = 2 J s_i (s_(i-1) + s_(i+1))
$$

Summing the whole chain to learn the cost of one flip is a waste. This number
needs two lookups.

```python playground
def chain_energy(spins, J):
    n = len(spins)
    return -J * sum(spins[i] * spins[(i + 1) % n] for i in range(n))


def flip_cost(spins, i, J):
    n = len(spins)
    return 2 * J * spins[i] * (spins[i - 1] + spins[(i + 1) % n])


aligned = [1] * 8
alternating = [1, -1] * 4
one_down = [1, 1, 1, -1, 1, 1, 1, 1]

for name, s in [("aligned", aligned), ("alternating", alternating), ("one down", one_down)]:
    print(f"{name:>12}: E = {chain_energy(s, 1):>3}")

before = chain_energy(aligned, 1)
flipped = aligned[:]
flipped[3] = -1
print("cost by energies:", chain_energy(flipped, 1) - before)
print("cost by neighbours:", flip_cost(aligned, 3, 1))
```

```text
     aligned: E =  -8
 alternating: E =   8
    one down: E =  -4
cost by energies: 4
cost by neighbours: 4
```

```exercise
flip-cost
```

## Boltzmann and the Metropolis rule

At temperature $T$ a state of energy $E$ occurs with probability proportional to

$$
P(E) prop e^(-E / (k T))
$$

where $k$ is Boltzmann's constant. We cannot list the $2^N$ states, so we sample
them. Start anywhere and propose a flip of a random spin. Then:

- If $Delta E <= 0$, accept. Falling in energy is always welcome.
- Otherwise accept with probability $e^(-Delta E / (k T))$.

Over many steps the visited states follow the Boltzmann law. The test is one
comparison of a uniform number $u$ with the exponential.

```exercise
accept-move
```

One step picks a spin, computes the cost, and flips or not. A sweep is $N$
steps, one per spin on average. Keep the chain in a list and the random numbers
in a list of trials, and the whole step is testable.

```exercise
metropolis-steps
```

**Calculate.** At $k T = J$, what is the chance of accepting a flip that costs
$Delta E = 4 J$?

<details data-kind="number" data-answer="0.018" data-rel=".05">
<summary>Answer</summary>

$e^(-4) = 0.018$, about 1.8 percent. At $k T = 4 J$ the same flip passes with
$e^(-1) = 0.37$.

</details>

## Checking against the exact answer

The chain can be solved exactly. The energy per spin and the heat capacity are

$$
U / N = -J tanh(J / (k T)), quad C / N = k (J / (k T))^2 / cosh^2(J / (k T))
$$

Run the chain from all spins up. Throw away the first 200 sweeps while it
forgets its start. This is equilibration. Then average the energy over 2000
sweeps.

```python playground
import math
import random


def flip_cost(spins, i, J):
    n = len(spins)
    return 2 * J * spins[i] * (spins[i - 1] + spins[(i + 1) % n])


def accept_move(delta_e, kT, u):
    return delta_e <= 0 or u < math.exp(-delta_e / kT)


def sweep(spins, kT, rng):
    n = len(spins)
    for _ in range(n):
        i = int(n * rng.random())
        if accept_move(flip_cost(spins, i, 1), kT, rng.random()):
            spins[i] = -spins[i]


n = 100
for kT in [0.5, 1.0, 2.0]:
    rng = random.Random(4)
    spins = [1] * n
    for _ in range(200):
        sweep(spins, kT, rng)
    total = 0.0
    sweeps = 2000
    for _ in range(sweeps):
        sweep(spins, kT, rng)
        total += -sum(spins[i] * spins[(i + 1) % n] for i in range(n)) / n
    print(f"kT = {kT}: E/N = {total / sweeps:.3f}, exact {-math.tanh(1 / kT):.3f}")
```

```text
kT = 0.5: E/N = -0.951, exact -0.964
kT = 1.0: E/N = -0.760, exact -0.762
kT = 2.0: E/N = -0.457, exact -0.462
```

The averages sit within 1.5 percent of the formula. The cold chain has the
largest error: its spins rarely flip, so it gains few new states per sweep.

## Heat capacity from fluctuations

Heat capacity is not an average. It is the size of the energy's wobble, as the
Boltzmann law gives

$$
C = (chevron.l E^2 chevron.r - chevron.l E chevron.r^2) / (k T^2)
$$

so the same run gives it, with no extra work.

```python playground
import math
import random


def flip_cost(spins, i, J):
    n = len(spins)
    return 2 * J * spins[i] * (spins[i - 1] + spins[(i + 1) % n])


def accept_move(delta_e, kT, u):
    return delta_e <= 0 or u < math.exp(-delta_e / kT)


def sweep(spins, kT, rng):
    n = len(spins)
    for _ in range(n):
        i = int(n * rng.random())
        if accept_move(flip_cost(spins, i, 1), kT, rng.random()):
            spins[i] = -spins[i]


def energy(spins):
    n = len(spins)
    return -sum(spins[i] * spins[(i + 1) % n] for i in range(n))


n = 100
print("   kT    C/N   exact")
for kT in [0.5, 1.0, 2.0]:
    rng = random.Random(5)
    spins = [1] * n
    for _ in range(200):
        sweep(spins, kT, rng)
    es = []
    for _ in range(4000):
        sweep(spins, kT, rng)
        es.append(energy(spins))
    mean = sum(es) / len(es)
    var = sum((e - mean) ** 2 for e in es) / len(es)
    exact = (1 / kT) ** 2 / math.cosh(1 / kT) ** 2
    print(f"{kT:>5} {var / kT**2 / n:>6.3f} {exact:>7.3f}")
```

```text
   kT    C/N   exact
  0.5  0.338   0.283
  1.0  0.448   0.420
  2.0  0.198   0.197
```

The warm value agrees. The cold ones are 7 and 19 percent high. A variance needs
many independent samples, and sweeps at low temperature are far from
independent. The 2-D lesson measures that.

**Think.** All spins on a long ring point up. What does it cost to turn a block
of 10 neighbours over? A block of 1000? What does that say about order in a
chain at $T > 0$?

<details data-kind="written" data-id="no-order-in-1d">
<summary>Answer</summary>

Both cost $4 J$. Only the two bonds at the ends of the block break, whatever its
length. A longer ring has more places to put such a block, so at any $T > 0$ a
long enough ring has some, and they destroy the order. The chain therefore has
no phase transition. On a square grid the border of a block grows with the
block, so large blocks are expensive and order can survive.

- Both blocks cost $4 J$, two broken bonds.
- A long chain always has such blocks at $T > 0$, so it never stays ordered.
- In two dimensions the cost grows with the block.

</details>

## Summary

- A ring of $N$ spins has $E = -J sum s_i s_(i+1)$.
- Flipping one spin costs $2 J s_i (s_(i-1) + s_(i+1))$, from two bonds.
- Metropolis accepts a lowering flip always, a raising flip with probability
  $e^(-Delta E / (k T))$.
- After equilibration, averages over sweeps match the exact $U = -N J tanh(J /
  (k T))$.
- Heat capacity comes from the variance of the energy.

## To go further

Landau, Páez and Bordeianu, chapter 17, sections 17.1 to 17.4, build the chain
and its exact solution, with the Metropolis algorithm and the equilibration rule
used here. Section 17.4.3 asks what happens with more than nearest neighbours.
