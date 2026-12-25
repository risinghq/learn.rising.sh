# Chance: the random walk

Chaos made one trajectory unpredictable. Many random trajectories together are
predictable again. This lesson simulates a walker that steps left or right by a
coin toss and measures how far it gets.

You need NumPy arrays and `cumsum`.

## One coin per step

A walker starts at 0. Each step it moves $+ 1$ or $- 1$ with equal chance. After
$n$ steps it is at $x_n$, the sum of $n$ coin results. The mean position
stays 0. What grows is the spread, measured by the mean squared displacement
over many walkers:

$$
"MSD" ( n ) = chevron.l ( x_n - x_0 )^2 chevron.r
$$

### Before you run it, guess

The walker moves one unit a step. After 100 steps, how far is it from the start
in the typical case?

1. About 100 units, because it moves 100 times.
2. About 50 units.
3. About 10 units.
4. About 1 unit.

<details data-answer="3">
<summary>Result</summary>

The third. The steps cancel one another. The simulation below says why: the mean
squared distance is $n$, so the typical distance is $sqrt(n)$.

</details>

## Many walkers at once

Draw all the walks as one array. Rows are walkers, columns are steps.

```python playground
import numpy as np


def walk(steps, walkers, seed):
    rng = np.random.default_rng(seed)
    moves = rng.choice([-1, 1], size=(walkers, steps))
    paths = np.cumsum(moves, axis=1)
    return np.concatenate([np.zeros((walkers, 1), dtype=int), paths], axis=1)


def mean_squared_displacement(paths):
    return ((paths - paths[:, :1]) ** 2).mean(axis=0)


paths = walk(steps=400, walkers=20000, seed=0)
msd = mean_squared_displacement(paths)
for n in (10, 100, 400):
    print(f"n = {n:>3}  msd = {msd[n]:>6.2f}  msd/n = {msd[n] / n:.3f}")
print(f"mean position after 400 steps: {paths[:, -1].mean():.3f}")
```

```text
n =  10  msd =  10.05  msd/n = 1.005
n = 100  msd = 100.73  msd/n = 1.007
n = 400  msd = 394.60  msd/n = 0.987
mean position after 400 steps: 0.165
```

The ratio $"MSD" / n$ stays at 1, within the noise of 20000 walkers. The mean
position is 0.165, close to 0 for a spread of 20. Each result carries a
statistical error of about $sqrt(2 / "walkers")$, here 1%.

**Think.** The ratio at $n = 400$ is 0.987, 1.3% from the exact 1. Is that
consistent with the noise?

<details data-kind="written" data-id="walk-ratio-noise">
<summary>Answer</summary>

The walkers' squared distances are spread by about the same size as their mean,
so the error of the mean is about $sqrt(2 / 20000) approx 1 %$. A 1.3%
difference is about 1.3 standard errors, which happens often. It is not a bug.

- Yes, it is consistent with the noise.
- The error of the mean is about 1 percent.
- A 1.3 percent gap is about 1.3 standard errors, which is common.

</details>

## Diffusion

$"MSD" ( n ) = n$ is the signature of diffusion: the squared distance grows in
proportion to time, not as time squared. A particle that moves in a straight
line has $"MSD" prop n^2$. A particle that diffuses has $"MSD" prop n$.
Physicists plot both on log axes and read the slope to tell the two apart. A
slope between 1 and 2 means something in between.

The same walk is behind the spread of heat, of a drop of ink and of a molecule
in a cell.

**Calculate.** A biased walker steps $+ 1$ with chance 0.6 and $- 1$ with chance
0.4. What is its $"MSD"$ after 100 steps?

<details data-kind="number" data-answer="496" data-rel=".01">
<summary>Answer</summary>

The mean step is $0.6 - 0.4 = 0.2$, so the walkers drift to 20 on average, which
gives $20^2 = 400$. Each step has a variance of $1 - 0.2^2 = 0.96$, which adds
96 for the spread around the drift. The total is 496. At small $n$ the spread
wins and the slope on log axes is near 1. At large $n$ the drift wins and it
goes to 2.

</details>

```exercise
walk
msd
```

## Summary

- A random walk of $n$ unit steps has $"MSD" = n$, so the typical distance is
  $sqrt(n)$.
- Averaging over many walkers gives a predictable result from unpredictable
  parts.
- A statistic from $N$ walkers has an error of about $1 / sqrt(N)$.
- The slope of the MSD on log axes tells diffusion ($n$) from straight motion
  ($n^2$).

To go further on your own:

- Repeat with a fixed seed and then without: what changes?
- Walk in two dimensions, one step along $x$ or $y$, and check that the MSD is
  still $n$.
