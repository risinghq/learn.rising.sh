# Counting boxes: the dimension of an attractor

Chaos leaves a shape behind. The Hénon–Heiles section was a set of points. A
chaotic attractor draws something finer than a curve and thinner than a filled
region. This lesson gives that in-between a number.

You need the idea of counting occupied cells from the Hénon–Heiles lesson. The
shape we measure comes from a two-line map, the Hénon map, which is the logistic
map with a second variable.

## Counting at several scales

Cover the plane with square boxes of side $epsilon$ and count the boxes that
hold a point. Call the count $N(epsilon)$. Halve $epsilon$ and count again.

- A line is crossed by twice as many small boxes: $N prop epsilon^(-1)$.
- A filled square needs four times as many: $N prop epsilon^(-2)$.

The exponent is the dimension:

$$
D = - lim_(epsilon -> 0) (ln N(epsilon)) / (ln epsilon)
$$

In practice we plot $ln N$ against $ln (1 / epsilon)$ and take the slope of a
least-squares line. The counting is a function of its own.

```exercise
box-count
```

## Check on shapes we know

A line should give $1$ and a filled square $2$. Here a diagonal line of $10^5$
points and a $300 times 300$ lattice, with $epsilon$ from $0.1$ down to
$0.00625$.

```python playground
import math


def box_count(points, size):
    return len({(math.floor(x / size), math.floor(y / size)) for x, y in points})


def slope(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)


def dimension(points, sizes):
    counts = [box_count(points, s) for s in sizes]
    return slope([math.log(1 / s) for s in sizes], [math.log(c) for c in counts])


line = [(i / 100000, i / 100000) for i in range(100000)]
square = [(i / 300, j / 300) for i in range(300) for j in range(300)]
sizes = [0.1 / 2**k for k in range(5)]
print(f"line    D = {dimension(line, sizes):.2f}")
print(f"square  D = {dimension(square, sizes):.2f}")
```

```text
line    D = 1.00
square  D = 2.00
```

Run this before you trust the code on a shape you do not know.

## The Hénon attractor

The Hénon map is $x_(n+1) = 1 - a x_n^2 + y_n$ and $y_(n+1) = b x_n$, with $a =
1.4$ and $b = 0.3$. We drop the first 1000 steps, keep $2 times 10^5$ points,
and count at seven sizes.

### Before you run it, guess

The attractor lies between a curve and a region. What is $D$?

1. Exactly $1$, since it looks like a bent curve.
2. Between $1$ and $2$.
3. Exactly $2$, since the orbit never repeats.

<details data-answer="2">
<summary>Result</summary>

The second. The count grows by a factor of $2.3$ to $2.4$ at each halving, not
by $2$ as for a line or by $4$ as for a region. The fit gives $D = 1.23$.
Careful counts with finer boxes and many more points give about $1.26$.

</details>

```python playground
import math


def box_count(points, size):
    return len({(math.floor(x / size), math.floor(y / size)) for x, y in points})


def slope(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)


def dimension(points, sizes):
    counts = [box_count(points, s) for s in sizes]
    return slope([math.log(1 / s) for s in sizes], [math.log(c) for c in counts])


def henon(n, a=1.4, b=0.3):
    x, y = 0.0, 0.0
    for _ in range(1000):
        x, y = 1 - a * x * x + y, b * x
    points = []
    for _ in range(n):
        x, y = 1 - a * x * x + y, b * x
        points.append((x, y))
    return points


sizes = [0.1 / 2**k for k in range(7)]
points = henon(200000)
for size in sizes:
    print(f"size {size:.5f}  boxes {box_count(points, size):>6}")
print(f"D = {dimension(points, sizes):.2f}")
```

```text
size 0.10000  boxes     81
size 0.05000  boxes    193
size 0.02500  boxes    466
size 0.01250  boxes   1086
size 0.00625  boxes   2539
size 0.00313  boxes   5860
size 0.00156  boxes  13607
D = 1.23
```

## Too few points

The counts only mean something if the points have filled the attractor at the
size of the box. We repeat the measurement with fewer points.

```python playground
import math


def box_count(points, size):
    return len({(math.floor(x / size), math.floor(y / size)) for x, y in points})


def slope(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)


def dimension(points, sizes):
    counts = [box_count(points, s) for s in sizes]
    return slope([math.log(1 / s) for s in sizes], [math.log(c) for c in counts])


def henon(n, a=1.4, b=0.3):
    x, y = 0.0, 0.0
    for _ in range(1000):
        x, y = 1 - a * x * x + y, b * x
    points = []
    for _ in range(n):
        x, y = 1 - a * x * x + y, b * x
        points.append((x, y))
    return points


sizes = [0.1 / 2**k for k in range(7)]
for n in (500, 5000, 50000, 500000):
    print(f"{n:>6} points  D = {dimension(henon(n), sizes):.2f}")
```

```text
   500 points  D = 0.43
  5000 points  D = 0.96
 50000 points  D = 1.21
500000 points  D = 1.23
```

With $500$ points almost every box holds a single point, so $N$ equals the
number of points at the small sizes, the slope flattens and $D$ comes out near
$0.4$. With $5 times 10^4$ points the value has nearly settled, and a tenfold
increase moves it by only $0.02$. A dimension that keeps changing as you add
points was not measured yet.

**Calculate.** At size $epsilon = 0.00156$, the run with $2 times 10^5$ points
holds $13607$ boxes. About how many boxes would a filled region of the same
extent, $2.5$ wide and $0.8$ tall, need?

<details data-kind="number" data-answer="800000" data-rel=".1">
<summary>Answer</summary>

$2.5 times 0.8 / (0.00156)^2 approx 8 times 10^5$ boxes. The attractor needs
$1.4 times 10^4$, under $2%$ of them.

</details>

## What the tables show

- $D$ is the slope of $ln N$ against $ln (1 / epsilon)$. A line gives $1$ and a
  square gives $2$, which is the check.
- The Hénon attractor gives about $1.23$ at this size range, and $1.26$ in the
  literature. It is a fractal: not a curve, not a region.
- A box count needs many more points than boxes. If $N$ equals the number of
  points, the measurement has stopped.
