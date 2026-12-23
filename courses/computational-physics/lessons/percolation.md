# Percolation

Fill each site of a square lattice with probability $p$. Neighbouring filled
sites join into clusters. Below a critical $p_c$ every cluster is small. Above
it one cluster crosses the whole lattice. Water through coffee grounds, current
through a metal-and-plastic composite and fire through a forest follow the same
rule. The change is sharp, and it sharpens as the lattice grows.

You need the random numbers lesson. We draw each site from
`np.random.default_rng`.

## Does a cluster span?

A cluster spans when some chain of filled neighbours joins the top row to the
bottom row. Neighbours are the four sites that share an edge. Diagonals do not
count.

Write the test. Start from the filled sites in the top row and spread to filled
neighbours. The grid has `True` for filled sites. Do not change it.

```exercise
spans
```

## The probability of spanning

We fill a lattice of side $L$ at probability $p$ and test for a spanning
cluster. We repeat 200 times and report the fraction that span. We do this for
three sizes.

### Before you run it, guess

For an infinite lattice the spanning probability is a step: 0 below $p_c$, 1
above. As $L$ grows, what happens to the curve at $p = 0.55$?

1. It rises toward 1.
2. It stays the same.
3. It falls toward 0.

<details data-answer="3">
<summary>Result</summary>

Option 3. The table below gives 0.27, 0.12, 0.07 for $L = 16, 32, 64$. A large
lattice sees the step more clearly, so a point just below $p_c$ looks more and
more empty.

</details>

```python playground
import numpy as np


def spans(open_sites):
    n = open_sites.shape[0]
    label = -np.ones((n, n), dtype=int)
    stack = [(0, j) for j in range(n) if open_sites[0, j]]
    for s in stack:
        label[s] = 0
    while stack:
        i, j = stack.pop()
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if 0 <= a < n and 0 <= b < n and open_sites[a, b] and label[a, b] < 0:
                label[a, b] = 0
                stack.append((a, b))
    return bool((label[-1] == 0).any())


rng = np.random.default_rng(2)
trials = 200
print(f"{'p':>6} " + " ".join(f"{'L=' + str(n):>7}" for n in (16, 32, 64)))
for p in (0.45, 0.55, 0.5927, 0.63, 0.70):
    row = []
    for n in (16, 32, 64):
        hits = sum(spans(rng.random((n, n)) < p) for _ in range(trials))
        row.append(hits / trials)
    print(f"{p:6.4f} " + " ".join(f"{h:7.2f}" for h in row))
```

```text
     p    L=16    L=32    L=64
0.4500    0.01    0.00    0.00
0.5500    0.27    0.12    0.07
0.5927    0.55    0.56    0.50
0.6300    0.75    0.85    0.94
0.7000    0.94    0.99    1.00
```

Below $p = 0.5927$ the fraction falls as $L$ grows. Above it, the fraction
rises. At $p = 0.5927$ it stays near one half for every size.

**Calculate.** The estimate at one cell of the table comes from 200 trials. The
spanning fraction is about 0.5. What is its standard error?

<details data-kind="number" data-answer="0.035" data-rel=".05">
<summary>Answer</summary>

$sqrt(p(1-p) slash N) = sqrt(0.25 slash 200) approx 0.035$. The three entries
0.55, 0.56 and 0.50 at $p_c$ agree within about two of these.

</details>

The slope is gentle on a small lattice, so one curve does not show $p_c$. We
find it where the curves for different $L$ cross.

## What the tables show

- The spanning fraction is a step in the limit $L -> infinity$ at $p_c approx
  0.5927$ for site percolation on the square lattice.
- Finite lattices smooth the step. The curves for different $L$ cross near
  $p_c$, and that crossing locates it.
- Each table cell is a binomial estimate with error near $0.5 slash sqrt(N)$.
