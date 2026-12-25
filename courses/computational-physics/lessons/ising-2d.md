# The Ising lattice: a phase transition

Move the spins from a line onto a square grid and something new appears. Below a
critical temperature the grid magnetizes by itself. Above it, it does not. The
change is sharp. Nothing in the rules mentions a critical temperature. It comes
out of the counting.

A simulation shows it, and also shows what is hard: near the transition the
simulation slows down, and its error bars lie unless you handle them.

You need the Ising chain lesson, for the Metropolis step.

## From a line to a grid

Each spin now has four neighbours: up, down, left and right. The edges wrap, so
the grid is a torus and every spin has all four. The cost of a flip is the same
formula with four terms:

$$
Delta E = 2 J s_(i,j) (s_(i-1,j) + s_(i+1,j) + s_(i,j-1) + s_(i,j+1))
$$

The rest of the algorithm does not change. Only the lookup does.

```exercise
flip-cost-2d
```

The exact answer is known for the infinite lattice (Onsager, 1944). The
transition lies at

$$
k T_c = (2 J) / ln(1 + sqrt(2)) = 2.269 J
$$

and below it the spontaneous magnetization per spin is

$$
M = (1 + z^2)^(1/4) (1 - 6 z^2 + z^4)^(1/8) / sqrt(1 - z^2), quad z = e^(-2 J / (k T))
$$

The sign of the total spin is arbitrary, since up and down are the same by
symmetry. We average the size $|M|$.

```python playground
import math
import random


def flip_cost_2d(grid, i, j, J):
    rows = len(grid)
    cols = len(grid[0])
    around = (
        grid[(i - 1) % rows][j]
        + grid[(i + 1) % rows][j]
        + grid[i][(j - 1) % cols]
        + grid[i][(j + 1) % cols]
    )
    return 2 * J * grid[i][j] * around


def sweep(grid, kT, rng):
    rows = len(grid)
    cols = len(grid[0])
    for _ in range(rows * cols):
        i = int(rows * rng.random())
        j = int(cols * rng.random())
        cost = flip_cost_2d(grid, i, j, 1)
        if cost <= 0 or rng.random() < math.exp(-cost / kT):
            grid[i][j] = -grid[i][j]


def magnetization(grid):
    return abs(sum(sum(row) for row in grid)) / (len(grid) * len(grid[0]))


def exact_magnetization(kT):
    z = math.exp(-2 / kT)
    return (1 + z * z) ** 0.25 * (1 - 6 * z * z + z**4) ** 0.125 / math.sqrt(1 - z * z)


L = 16
print(f"critical kT = {2 / math.log(1 + math.sqrt(2)):.4f}")
print("   kT   |M| run   exact (infinite lattice)")
for kT in [1.5, 2.0, 2.3, 2.6, 3.5]:
    rng = random.Random(6)
    grid = [[1] * L for _ in range(L)]
    for _ in range(300):
        sweep(grid, kT, rng)
    total = 0.0
    for _ in range(700):
        sweep(grid, kT, rng)
        total += magnetization(grid)
    exact = f"{exact_magnetization(kT):.3f}" if kT < 2.269 else "-"
    print(f"{kT:>5} {total / 700:>8.3f} {exact:>8}")
```

```text
critical kT = 2.2692
   kT   |M| run   exact (infinite lattice)
  1.5    0.986    0.986
  2.0    0.894    0.911
  2.3    0.607        -
  2.6    0.322        -
  3.5    0.128        -
```

Below $T_c$ the grid sits close to the infinite-lattice curve. The grid is only
16 by 16, so the drop is rounded. A real transition needs infinite size. Above
$T_c$ the grid does not fall to zero. The leftover shrinks as $1 / sqrt(N)$ for
$N$ spins, like a random sum of $N$ signs. It is larger than that sum, because
neighbours still point the same way.

```figure
ising-lattice
```

## What the lattice does near T_c

Drag the slider in the figure from cold to hot. Cold: one big domain of equal
spins, and the odd one out flickers. Hot: salt and pepper. In between, around $k
T = 2.27 J$: domains of every size, from single spins to the whole grid. That is
a critical state.

The picture explains the cost. A single flip changes one spin. To turn a domain
over by single flips, many steps must go the wrong way first. The system forgets
its past slowly. This is critical slowing down.

**Calculate.** A grid has 16 by 16 spins and is at $k T = 1.5 J$. What is the
largest $Delta E$ a single flip can cost, in units of $J$?

<details data-kind="number" data-answer="8">
<summary>Answer</summary>

A spin surrounded by four equal spins costs $2 J times 4 = 8 J$ to flip. The
Metropolis chance is $e^(-8 / 1.5) = 0.005$.

</details>

## Memory in the chain

Two sweeps in a row are not independent. We measure that with the
autocorrelation of the series $x_t$, here the magnetization after each sweep:

$$
rho(tau) = (sum_t (x_t - overline(x)) (x_(t+tau) - overline(x))) / (sum_t (x_t - overline(x))^2)
$$

It is 1 at lag zero and falls toward 0 once the chain has forgotten. The lag
where it drops is the correlation time. Sweeps closer than that count as one
sample.

```exercise
autocorrelation
```

## Honest error bars

If the samples were independent, the error of the mean would be $s / sqrt(N)$.
With memory, it is larger. The cheapest repair is blocking. Cut the series into
blocks longer than the correlation time. The block means are nearly independent,
so apply the plain formula to them:

$$
sigma = s_"blocks" / sqrt(n_"blocks")
$$

```python playground
import math
import random


def flip_cost_2d(grid, i, j, J):
    rows = len(grid)
    cols = len(grid[0])
    around = (
        grid[(i - 1) % rows][j]
        + grid[(i + 1) % rows][j]
        + grid[i][(j - 1) % cols]
        + grid[i][(j + 1) % cols]
    )
    return 2 * J * grid[i][j] * around


def sweep(grid, kT, rng):
    rows = len(grid)
    cols = len(grid[0])
    for _ in range(rows * cols):
        i = int(rows * rng.random())
        j = int(cols * rng.random())
        cost = flip_cost_2d(grid, i, j, 1)
        if cost <= 0 or rng.random() < math.exp(-cost / kT):
            grid[i][j] = -grid[i][j]


def magnetization(grid):
    return abs(sum(sum(row) for row in grid)) / (len(grid) * len(grid[0]))


def autocorrelation(series, lag):
    n = len(series)
    mean = sum(series) / n
    top = sum((series[t] - mean) * (series[t + lag] - mean) for t in range(n - lag))
    bottom = sum((x - mean) ** 2 for x in series)
    return top / bottom


def block_error(series, size):
    nb = len(series) // size
    means = [sum(series[b * size : (b + 1) * size]) / size for b in range(nb)]
    mean = sum(means) / nb
    var = sum((m - mean) ** 2 for m in means) / (nb - 1)
    return math.sqrt(var / nb)


L = 16
for kT in [1.5, 2.27, 3.5]:
    rng = random.Random(7)
    grid = [[1] * L for _ in range(L)]
    for _ in range(300):
        sweep(grid, kT, rng)
    series = []
    for _ in range(4000):
        sweep(grid, kT, rng)
        series.append(magnetization(grid))
    naive = block_error(series, 1)
    blocked = block_error(series, 200)
    lags = " ".join(f"{autocorrelation(series, lag):.2f}" for lag in [1, 10, 50])
    print(f"kT = {kT}: autocorrelation at lags 1, 10, 50: {lags}")
    print(f"         error bar naive {naive:.4f}, blocks of 200 {blocked:.4f}")
```

```text
kT = 1.5: autocorrelation at lags 1, 10, 50: 0.51 0.00 -0.01
         error bar naive 0.0002, blocks of 200 0.0003
kT = 2.27: autocorrelation at lags 1, 10, 50: 0.95 0.63 -0.00
         error bar naive 0.0026, blocks of 200 0.0141
kT = 3.5: autocorrelation at lags 1, 10, 50: 0.68 0.07 0.09
         error bar naive 0.0015, blocks of 200 0.0049
```

At $k T = 1.5 J$ the two error bars almost agree, because memory is short. At $k
T = 3.5 J$ one sweep still remembers the last, and the naive bar is three times
too small. At $k T = 2.27 J$ the autocorrelation is still 0.63 after 10 sweeps.
The naive bar of 0.0026 is five times too small. The blocked bar of 0.014 is the
real one. A run that quotes the naive bar claims a precision it does not have.

**Think.** We used blocks of 200 without saying why. How would you pick the size
from the data?

<details data-kind="written" data-id="block-size">
<summary>Answer</summary>

Compute the bar for sizes 1, 2, 4, 8 and so on. It grows while the blocks are
shorter than the memory of the series, then levels off. Use a size on the flat
part. Keep at least 20 or so blocks, since a bar made from a handful of means is
itself noisy. If the bar is still growing when you run out of blocks, the run is
too short to give an honest bar.

- Plot the error bar against the block size.
- Take a size where the bar has stopped growing.
- Keep enough blocks, about 20 or more.

</details>

```exercise
block-error
```

## Summary

- On a periodic square grid each spin has four neighbours and a flip costs $2 J
  s sum_"nn" s$.
- The infinite lattice orders below $k T_c = 2.269 J$.
- A finite grid rounds the transition, and the disordered phase keeps a residual
  $|M|$ that shrinks as $1 / sqrt(N)$.
- Near $T_c$ the autocorrelation time grows: critical slowing down.
- Error bars need blocking. The naive $s / sqrt(N)$ can be several times too
  small.

## To go further

Landau, Páez and Bordeianu, chapter 17, sections 17.1 to 17.4, give the
Metropolis algorithm and its equilibration. Sections 17.5 and 17.6 present
Wang-Landau sampling, a method that avoids critical slowing down by sampling the
energy evenly.
