# Wang–Landau sampling

Metropolis samples states with probability $e^(-E slash k T)$. It needs one run
for each temperature. Wang–Landau estimates the density of states $g(E)$, the
number of states at each energy, in one run. It then gives the energy, the heat
capacity and the entropy at every temperature.

You need the 2D Ising lesson and the replica exchange lesson. We use a small
lattice, so that we can check the answer against an exact count.

## One run for every temperature

A walker visits states by spin flips. It accepts a flip from energy $E$ to $E'$
with probability $min(1, g(E) slash g(E'))$. A state in a common energy is less
likely to be chosen than one in a rare energy, so the walker spends the same
time at every energy. We do not know $g$ at the start. We set $ln g = 0$ and add
$ln f$ to $ln g(E)$ at the energy where the walker sits, after every step. A
visited energy gets heavier, so the walker leaves it.

We start at $ln f = 1$. When the histogram of visits is flat, we halve $ln f$
and reset the histogram. The run ends at $ln f = 10^(-8)$.

## A $4 times 4$ lattice

The $4 times 4$ periodic Ising lattice has $2^16 = 65536$ states and 15
energies. We count them exactly, and we run Wang–Landau with the flatness set at
90 percent of the mean. The table compares the two.

```python playground
import math
import random

L = 4
N = L * L


def energy(s):
    e = 0
    for x in range(L):
        for y in range(L):
            e -= s[x][y] * (s[(x + 1) % L][y] + s[x][(y + 1) % L])
    return e


def exact_counts():
    counts = {}
    for bits in range(2**N):
        s = [[1 if bits >> (L * x + y) & 1 else -1 for y in range(L)] for x in range(L)]
        e = energy(s)
        counts[e] = counts.get(e, 0) + 1
    return counts


def wang_landau(final_ln_f, seed):
    rng = random.Random(seed)
    s = [[1] * L for _ in range(L)]
    e = energy(s)
    ln_g = {}
    ln_f = 1.0
    while ln_f > final_ln_f:
        hist = {}
        while True:
            for _ in range(50000):
                x, y = rng.randrange(L), rng.randrange(L)
                nb = s[(x + 1) % L][y] + s[(x - 1) % L][y] + s[x][(y + 1) % L] + s[x][(y - 1) % L]
                e_new = e + 2 * s[x][y] * nb
                if math.log(rng.random()) < ln_g.get(e, 0.0) - ln_g.get(e_new, 0.0):
                    s[x][y] = -s[x][y]
                    e = e_new
                ln_g[e] = ln_g.get(e, 0.0) + ln_f
                hist[e] = hist.get(e, 0) + 1
            if len(hist) == len(exact) and min(hist.values()) > 0.9 * sum(hist.values()) / len(
                hist
            ):
                break
        ln_f /= 2
    return ln_g


exact = exact_counts()
ln_g = wang_landau(1e-8, 2)
top = max(ln_g.values())
total = math.log(sum(math.exp(v - top) for v in ln_g.values())) + top
ln_g = {e: v - total + N * math.log(2) for e, v in ln_g.items()}
print(f"{'E':>4} {'exact g':>8} {'Wang-Landau':>12}")
for e in sorted(exact):
    print(f"{e:>4} {exact[e]:>8} {math.exp(ln_g[e]):>12.0f}")
worst = max(abs(ln_g[e] - math.log(exact[e])) for e in exact)
print("every g within 10 percent:", worst < math.log(1.1))
```

```text
   E  exact g  Wang-Landau
 -32        2            2
 -24       32           30
 -20       64           61
 -16      424          403
 -12     1728         1691
  -8     6688         6642
  -4    13568        13563
   0    20524        20576
   4    13568        13632
   8     6688         6681
  12     1728         1729
  16      424          429
  20       64           64
  24       32           32
  32        2            2
every g within 10 percent: True
```

Wang–Landau finds $g(E)$ over four orders of magnitude, from the 2 ground states
to the 20524 states at $E = 0$, within 10 percent at every energy. It never saw
a temperature. We normalise it so that $sum g = 2^16$.

## Thermodynamics from the table

With $g$ in hand, any temperature costs a sum. The weight of level $E$ is $g(E)
e^(-E slash k T)$. The mean energy is $U = sum E g e^(-E slash k T) slash Z$,
and the heat capacity is $C = (chevron.l E^2 chevron.r - chevron.l E
chevron.r^2) slash (k T)^2$. The sum must be done in logs, because $g$ is a
number as large as $e^10$ here and as large as $e^(1000)$ on a real lattice.

```exercise
dos-thermodynamics
```

We apply it to both the exact counts and the Wang–Landau estimate, at three
temperatures around the critical one ($k T approx 2.27$ for the infinite
lattice).

```python playground
import math
import random

L = 4
N = L * L


def energy(s):
    e = 0
    for x in range(L):
        for y in range(L):
            e -= s[x][y] * (s[(x + 1) % L][y] + s[x][(y + 1) % L])
    return e


def exact_counts():
    counts = {}
    for bits in range(2**N):
        s = [[1 if bits >> (L * x + y) & 1 else -1 for y in range(L)] for x in range(L)]
        e = energy(s)
        counts[e] = counts.get(e, 0) + 1
    return counts


def wang_landau(final_ln_f, seed):
    rng = random.Random(seed)
    s = [[1] * L for _ in range(L)]
    e = energy(s)
    ln_g = {}
    ln_f = 1.0
    while ln_f > final_ln_f:
        hist = {}
        while True:
            for _ in range(50000):
                x, y = rng.randrange(L), rng.randrange(L)
                nb = s[(x + 1) % L][y] + s[(x - 1) % L][y] + s[x][(y + 1) % L] + s[x][(y - 1) % L]
                e_new = e + 2 * s[x][y] * nb
                if math.log(rng.random()) < ln_g.get(e, 0.0) - ln_g.get(e_new, 0.0):
                    s[x][y] = -s[x][y]
                    e = e_new
                ln_g[e] = ln_g.get(e, 0.0) + ln_f
                hist[e] = hist.get(e, 0) + 1
            if len(hist) == len(exact) and min(hist.values()) > 0.9 * sum(hist.values()) / len(
                hist
            ):
                break
        ln_f /= 2
    return ln_g


def thermo(energies, ln_g, kT):
    w = [lg - e / kT for e, lg in zip(energies, ln_g)]
    top = max(w)
    p = [math.exp(v - top) for v in w]
    z = sum(p)
    u = sum(pi * e for pi, e in zip(p, energies)) / z
    u2 = sum(pi * e * e for pi, e in zip(p, energies)) / z
    return u, (u2 - u * u) / kT**2


exact = exact_counts()
ln_g = wang_landau(1e-8, 2)
energies = sorted(exact)
top = max(ln_g.values())
total = math.log(sum(math.exp(v - top) for v in ln_g.values())) + top
wl = [ln_g[e] - total + N * math.log(2) for e in energies]
true = [math.log(exact[e]) for e in energies]
close = True
for kT in (1.5, 2.27, 3.5):
    u_wl, c_wl = thermo(energies, wl, kT)
    u_ex, c_ex = thermo(energies, true, kT)
    print(f"kT = {kT}: U/N = {u_ex / N:.3f}, C/N = {c_ex / N:.3f}")
    close = close and abs(u_wl - u_ex) / N < 0.03 and abs(c_wl - c_ex) / N < 0.1
print("Wang-Landau gives the same U and C within 0.03 and 0.1:", close)
```

```text
kT = 1.5: U/N = -1.951, C/N = 0.200
kT = 2.27: U/N = -1.565, C/N = 0.784
kT = 3.5: U/N = -0.776, C/N = 0.376
Wang-Landau gives the same U and C within 0.03 and 0.1: True
```

Of the three temperatures, the heat capacity is largest at $k T = 2.27$. A $4
times 4$ lattice is small, so the peak is broad. The two methods agree on $U$
and $C$ at all three temperatures.

### Before you run it, guess

Metropolis at one temperature near $k T = 2.27$ has long autocorrelation. What
does Wang–Landau do at a first-order transition, where Metropolis is trapped
between two phases?

1. It is trapped too, because it uses the same spin flips.
2. It crosses, because it samples all energies equally.
3. It is slower, because it has more to estimate.

<details data-answer="2">
<summary>Result</summary>

Option 2. At a first-order transition, the energies between the two phases are
rare, and Metropolis at that temperature almost never visits them. Wang–Landau
weights by $1 slash g$, so rare energies are as likely as common ones. The
walker crosses the gap. This is why it is used for first-order transitions.

</details>

**Calculate.** The ground state is $g = 2$ and the total is $2^16$. What is the
entropy per spin $S slash N$ at infinite temperature, in units of $k$?

<details data-kind="number" data-answer="0.693" data-rel=".01">
<summary>Answer</summary>

At infinite temperature all $2^16$ states are equally likely, so $S = k
ln(2^16) = 16 k ln 2$, and $S slash N = ln 2 approx 0.693$. At the ground state,
$S = k ln 2$, so $S slash N = 0.043$, which vanishes in the limit of a large
lattice.

</details>

## What the table shows

- Wang–Landau estimates $g(E)$ with a walker that visits every energy equally.
- One table gives $U$, $C$ and $S$ at every temperature.
- The sums run in logs, so $g$ can be larger than any float.

## To go further

The flat histogram is the cost: for a large lattice the walk across all energies
takes long. The accuracy is set by the final $ln f$ and the flatness. Tight
values cost time, and loose ones leave a systematic error.
