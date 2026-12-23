# Simulated annealing

Metropolis sampling at a fixed temperature finds the likely states. The same
rule also finds the best state, if we lower the temperature slowly. A hot walker
crosses barriers. A cold walker settles. This is simulated annealing, and the
travelling salesperson problem is its classic test.

You need the Metropolis rule from the Ising chain lesson. The energy is now the
length $L$ of a closed tour through $N$ cities, and the temperature $k T$ has
the units of length.

## A move that keeps the tour valid

A tour is an order of visits. We cannot change one entry alone, because the tour
would visit one city twice and miss another. The 2-opt move reverses a segment
between positions $i$ and $j$. It removes two edges and adds two others, so the
change in length costs four distances, not $N$.

```exercise
reverse-segment
```

The Metropolis rule is the same as in the Ising lesson. A shorter tour is always
kept. A longer tour is kept with probability $e^(-Delta L slash k T)$.

## Quench or anneal

We place 40 random cities in the unit square. A random order has a length
near 22. We run 6 walkers of 60000 moves each. The quench holds $k T$ low from
the start. The anneal starts at $k T = 0.5$ and lowers it geometrically to
$0.005$.

```python playground
import math
import random

n = 40
rng = random.Random(5)
cities = [(rng.random(), rng.random()) for _ in range(n)]


def dist(a, b):
    return math.hypot(cities[a][0] - cities[b][0], cities[a][1] - cities[b][1])


def tour_length(tour):
    return sum(dist(tour[k], tour[(k + 1) % n]) for k in range(n))


def reverse_cost(tour, i, j):
    a, b, c, d = tour[i - 1], tour[i], tour[j], tour[(j + 1) % n]
    return dist(a, c) + dist(b, d) - dist(a, b) - dist(c, d)


def run(kT_start, kT_end, steps, seed):
    draw = random.Random(seed)
    tour = list(range(n))
    length = tour_length(tour)
    factor = (kT_end / kT_start) ** (1 / steps)
    kT = kT_start
    for _ in range(steps):
        i, j = sorted(draw.sample(range(1, n), 2))
        delta = reverse_cost(tour, i, j)
        if delta <= 0 or draw.random() < math.exp(-delta / kT):
            tour[i : j + 1] = tour[i : j + 1][::-1]
            length += delta
        kT *= factor
    return length


steps = 60000
quench = [run(0.005, 0.005, steps, s) for s in range(6)]
anneal = [run(0.5, 0.005, steps, s) for s in range(6)]
print(f"random order: {tour_length(list(range(n))):.1f}")
print(f"quench: mean {sum(quench) / 6:.1f}, worst {max(quench):.1f}")
print(f"anneal: mean {sum(anneal) / 6:.1f}, worst {max(anneal):.1f}")
print("anneal beats quench on average:", sum(anneal) < sum(quench))
print("anneal's worst beats quench's worst:", max(anneal) < max(quench))
```

```text
random order: 22.0
quench: mean 5.7, worst 6.2
anneal: mean 5.5, worst 5.6
anneal beats quench on average: True
anneal's worst beats quench's worst: True
```

Both reduce the length from 22 to about 6. The quench walker accepts almost only
shorter tours, so it stops in the first local minimum it reaches. The annealed
walker starts hot, accepts longer tours and leaves those minima behind. Its
worst walker beats the quench's worst, and its mean is shorter.

### Before you run it, guess

The anneal cools from $k T = 0.5$ to $0.005$ in 60000 moves. We cool over 10
times as many moves. What happens to the final length?

1. It gets shorter, and the gain shrinks as we add moves.
2. It gets much shorter, and the walkers all agree.
3. It stays the same.

<details data-answer="1">
<summary>Result</summary>

Option 1. A slower cooling keeps the walker closer to equilibrium at each
temperature, so it settles into a deeper valley. The gain shrinks because the
shortest tour is a fixed number, and we only approach it. There is no schedule
that finds it for certain in a fixed time. Annealing gives a good tour, not a
proof.

</details>

**Calculate.** The geometric schedule multiplies $k T$ by a fixed factor each
move. For 60000 moves from 0.5 to 0.005, what is the factor?

<details data-kind="number" data-answer="0.999923" data-abs=".00002">
<summary>Answer</summary>

The factor is $(0.005 slash 0.5)^(1 slash 60000) = 0.01^(1 slash 60000)$, which
is $e^(ln(0.01) slash 60000) approx 1 - 7.7 times 10^(-5)$. Each move cools the
walker by under 0.01 percent.

</details>

## What the table shows

- A 2-opt move changes the length through four edges, so testing a move costs
  $O(1)$ and not $O(N)$.
- The quench ends in the nearest local minimum. The anneal escapes some of them.
- The temperature schedule is a choice. Slower is better, and never certain.

## To go further

The Ising lessons sample a distribution at one temperature. Annealing samples a
sequence of them. The next lesson runs several temperatures at once.
