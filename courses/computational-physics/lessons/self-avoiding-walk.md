# The self-avoiding walk

A polymer cannot cross itself. Two segments cannot sit in the same place. A
random walk ignores that rule, so it is a poor model of a chain. This lesson
adds the rule, counts every allowed walk for short chains, and measures how much
the rule stretches the chain.

You need the random walk lesson. There $chevron.l R^2 chevron.r = n$ for $n$
unit steps.

## Count the walks

A self-avoiding walk on the square lattice starts at the origin and takes $n$
steps of length 1. It never visits a site twice. The plain walk has $4^n$ paths.
The rule removes the ones that cross, so fewer remain.

Write the counter first. It grows the walk one site at a time and keeps the
visited sites in a set.

```exercise
count-walks
```

## Enumerate and measure

We list every walk up to $n = 11$ and average $R^2$, the squared distance from
start to end, over all of them. Exact enumeration has no sampling noise, so the
table is the true average.

### Before you run it, guess

For a plain walk $chevron.l R^2 chevron.r prop n$. For the self-avoiding walk we
fit $chevron.l R^2 chevron.r prop n^(2 nu)$. The theory value is $nu = 3 slash
4$ in two dimensions. Will the fitted exponent of $R^2$ be

1. Below 1.
2. Equal to 1.
3. Between 1 and 2.

<details data-answer="3">
<summary>Result</summary>

Option 3. The fit below gives about 1.44 against the theory 1.50. The chain
pushes itself apart, so it is longer than a plain walk, but it is not a straight
rod (exponent 2).

</details>

```python playground
import numpy as np

moves = [(1, 0), (-1, 0), (0, 1), (0, -1)]
N = 11
count = np.zeros(N + 1, dtype=int)
r2_sum = np.zeros(N + 1)


def grow(pos, seen, step):
    count[step] += 1
    r2_sum[step] += pos[0] ** 2 + pos[1] ** 2
    if step == N:
        return
    for a, b in moves:
        nxt = (pos[0] + a, pos[1] + b)
        if nxt not in seen:
            seen.add(nxt)
            grow(nxt, seen, step + 1)
            seen.remove(nxt)


grow((0, 0), {(0, 0)}, 0)

print(f"{'steps':>6} {'walks':>8} {'4^n':>9} {'mean R^2':>9} {'plain walk':>11}")
for n in range(1, N + 1):
    print(f"{n:>6} {count[n]:>8} {4**n:>9} {r2_sum[n] / count[n]:9.2f} {n:>11}")
n = np.arange(4, N + 1)
slope = np.polyfit(np.log(n), np.log(r2_sum[4:] / count[4:]), 1)[0]
print(f"fitted exponent of R^2 against n: {slope:.2f}  (theory 2 nu = 1.50)")
```

```text
 steps    walks       4^n  mean R^2  plain walk
     1        4         4      1.00           1
     2       12        16      2.67           2
     3       36        64      4.56           3
     4      100       256      7.04           4
     5      284      1024      9.56           5
     6      780      4096     12.57           6
     7     2172     16384     15.56           7
     8     5916     65536     19.01           8
     9    16268    262144     22.41           9
    10    44100   1048576     26.24          10
    11   120292   4194304     30.02          11
fitted exponent of R^2 against n: 1.44  (theory 2 nu = 1.50)
```

The walk count grows by a factor near 2.7 per step, not 4. The mean $R^2$ grows
faster than $n$.

**Calculate.** A plain walk has $n$ steps and $R^2 = n$. For $n = 11$ the table
gives $R^2 approx 30$. By what factor is the chain stretched in length?

<details data-kind="number" data-answer="1.65" data-rel=".02">
<summary>Answer</summary>

The length scales as $R = sqrt(R^2)$. The ratio is $sqrt(30 slash 11) approx
1.65$.

</details>

Short chains drift from the asymptotic exponent, so the fit sits a little below
1.50. Longer chains need sampling, since each step makes enumeration about 2.7
times more expensive.

## What the tables show

- The rule removes paths: 100 walks of 4 steps instead of 256.
- The exact average $R^2$ grows with an exponent near $2 nu = 1.5$, not 1.
- Exact enumeration in Python stops near $n = 20$. Beyond it we sample.
