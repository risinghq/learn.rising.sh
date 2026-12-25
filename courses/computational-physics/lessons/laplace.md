# Laplace's equation: relaxing a plate

A metal plate has one edge held hot and the other three held cold. After a while
the temperature stops changing. What does it look like? The steady state obeys
Laplace's equation, and the same equation describes electric potential in empty
space. This lesson solves it by guessing and correcting, and then makes the
correcting much faster.

You need nested lists in Python and the idea of an error that shrinks every
step.

## One rule for the whole plate

Put a grid of points on the plate. Laplace's equation says that at each point

$$
nabla^2 T = (partial^2 T) / (partial x^2) + (partial^2 T) / (partial y^2) = 0
$$

Replace each second derivative with a difference. On a square grid the equation
reduces to one sentence: each interior point equals the mean of its four
neighbours.

$$
T_(i,j) = 1/4 (T_(i+1,j) + T_(i-1,j) + T_(i,j+1) + T_(i,j-1))
$$

The edge values are fixed. They are the boundary condition, and they are the
only thing that tells one problem from another. Nothing in the rule says where
the heat comes from. The edges carry all of it.

## Jacobi: replace every point at once

You cannot solve a rule where every point depends on its neighbours directly.
Instead, start from any guess, say zero inside, and apply the rule over and
over. Each pass is a sweep. Jacobi's method builds a new grid from the old one
and swaps them at the end of the sweep.

```python playground
def plate(size):
    grid = [[0.0] * size for _ in range(size)]
    grid[0] = [100.0] * size
    return grid


def jacobi_sweep(grid):
    size = len(grid)
    new = [row[:] for row in grid]
    for i in range(1, size - 1):
        for j in range(1, size - 1):
            new[i][j] = (grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1]) / 4
    change = max(abs(new[i][j] - grid[i][j]) for i in range(size) for j in range(size))
    return new, change


grid = plate(10)
for sweep in range(1, 4):
    grid, change = jacobi_sweep(grid)
    print(f"sweep {sweep}: largest change {change:.3f}, next to the hot edge {grid[1][5]:.3f}")

grid = plate(10)
count = 0
change = 1.0
while change > 1e-4:
    grid, change = jacobi_sweep(grid)
    count += 1
print(f"Jacobi needed {count} sweeps, centre {grid[5][5]:.3f}")
```

```text
sweep 1: largest change 25.000, next to the hot edge 25.000
sweep 2: largest change 12.500, next to the hot edge 37.500
sweep 3: largest change 7.812, next to the hot edge 45.312
Jacobi needed 163 sweeps, centre 20.440
```

The guess starts to fill in from the hot edge. A sweep moves the heat one point
further in, so it takes at least as many sweeps as there are points before the
far side feels anything. The largest change per sweep halves at first and then
decays slowly. Stop when it falls below a tolerance.

## Gauss-Seidel and SOR: use what you just computed

Jacobi throws away good news. When it updates point $(i,j)$, the points above
and to the left have already been recomputed, but it still reads their old
values. Gauss-Seidel reads them as soon as they exist and updates the grid in
place. It converges in about half the sweeps.

The change at each point has a sign, and the next sweeps tend to push the same
way. So push further. Successive over-relaxation, SOR, multiplies the change by
a factor $omega$ before adding it:

$$
T_(i,j) <- T_(i,j) + omega (overline(T) - T_(i,j))
$$

where $overline(T)$ is the mean of the four neighbours. With $omega = 1$ this is
Gauss-Seidel. The method converges only for $0 < omega < 2$. The best value lies
between 1 and 2, and moves toward 2 as the grid gets finer.

```python playground
def plate(size):
    grid = [[0.0] * size for _ in range(size)]
    grid[0] = [100.0] * size
    return grid


def sor_sweep(grid, omega):
    size = len(grid)
    biggest = 0.0
    for i in range(1, size - 1):
        for j in range(1, size - 1):
            mean = (grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1]) / 4
            step = omega * (mean - grid[i][j])
            grid[i][j] += step
            biggest = max(biggest, abs(step))
    return biggest


def sweeps_needed(omega, tolerance=1e-4):
    grid = plate(10)
    count = 0
    while True:
        count += 1
        if sor_sweep(grid, omega) < tolerance:
            return count


for omega in [1.0, 1.2, 1.5, 1.8, 1.95]:
    print(f"omega {omega:.2f}: {sweeps_needed(omega):3d} sweeps")
```

```text
omega 1.00:  87 sweeps
omega 1.20:  58 sweeps
omega 1.50:  21 sweeps
omega 1.80:  61 sweeps
omega 1.95: 259 sweeps
```

Look at the column. Moving from $omega = 1$ to 1.5 cuts the work by a factor of
four. Past the best value, the count climbs again, because the method overshoots
and has to settle. At $omega = 1.95$ it is slower than plain Gauss-Seidel.

Watch the error shrink for the three methods. Drag $omega$ and see the knee in
the curve.

```figure
laplace-relax
```

The plot at the left shows the temperature down the middle of the plate after
the sweeps you chose, against the finished answer. The plot at the right shows
the size of the largest change on a log scale, so a straight line means a steady
geometric decay. Steeper is faster.

## Past the limit

Take $omega$ above 2 and the correction is larger than the error it fixes. The
error grows every sweep.

```python playground
def plate(size):
    grid = [[0.0] * size for _ in range(size)]
    grid[0] = [100.0] * size
    return grid


def sor_sweep(grid, omega):
    size = len(grid)
    biggest = 0.0
    for i in range(1, size - 1):
        for j in range(1, size - 1):
            mean = (grid[i - 1][j] + grid[i + 1][j] + grid[i][j - 1] + grid[i][j + 1]) / 4
            step = omega * (mean - grid[i][j])
            grid[i][j] += step
            biggest = max(biggest, abs(step))
    return biggest


for omega in [1.8, 2.0, 2.05]:
    grid = plate(10)
    changes = []
    for sweep in range(60):
        changes.append(sor_sweep(grid, omega))
    print(
        f"omega {omega:.2f}: change after 20 sweeps {changes[19]:.2e}, after 60 {changes[59]:.2e}"
    )
```

```text
omega 1.80: change after 20 sweeps 8.11e-01, after 60 1.10e-04
omega 2.00: change after 20 sweeps 1.05e+02, after 60 8.37e+01
omega 2.05: change after 20 sweeps 3.47e+02, after 60 1.82e+03
```

At $omega = 1.8$ the change falls to $10^(-4)$. At 2.0 it never shrinks. At 2.05
it explodes. The boundary at 2 is sharp. Because the best $omega$ depends on the
grid size, a real solver often measures it on the fly.

**Think.** You have a graphics card that updates thousands of points at once.
Which of the two can use it as written, Jacobi or Gauss-Seidel?

<details data-kind="written" data-id="parallel-sweep">
<summary>Answer</summary>

Jacobi. Each new value reads only the old grid, so all points can be updated
together. Gauss-Seidel reads values computed earlier in the same sweep, so the
points form a queue. There is a repair: colour the grid like a chessboard. A
black point has only white neighbours, so you can update all the black points at
once and then all the white ones. This keeps the speed of Gauss-Seidel and SOR.

- Jacobi, because it reads only the old grid.
- Gauss-Seidel needs values from the same sweep, in order.
- A chessboard colouring makes Gauss-Seidel parallel.

</details>

## Your turn

**Calculate.** Take a plate with a 4 by 4 grid whose edge values are
$[1,2,3,4]$, $[5,.,.,6]$, $[7,.,.,8]$ and $[9,10,11,12]$, with 0 in the four
interior points. What is the top-left interior value after one Jacobi sweep?

<details data-kind="number" data-answer="1.75" data-rel=".01">
<summary>Answer</summary>

Its neighbours are 2 above, 5 to the left, and 0 to the right and below. The
mean is $(2 + 5 + 0 + 0)/4 = 1.75$.

</details>

Write one Jacobi sweep, then the in-place SOR sweep, then the loop that counts
sweeps.

```exercise
jacobi-sweep
sor-sweep
sweeps-needed
```

## Summary

- Laplace's equation says each point is the mean of its neighbours. The edges
  fix the answer.
- Jacobi sweeps from the old grid. Gauss-Seidel updates in place and takes about
  half the sweeps.
- SOR multiplies the change by $omega$. A value near 1.5 on a small plate cuts
  the work fourfold.
- The method fails for $omega >= 2$.
- Stop when the largest change in a sweep falls below a tolerance.

## To go further

Landau, Páez and Bordeianu, chapter 19, solve the same problem for capacitor
plates, compare with a Fourier series solution and plot the electric field.
