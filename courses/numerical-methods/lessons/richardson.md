# Richardson extrapolation

The central difference reaches about 11 digits at its best step, and rounding
stops it there. A better route uses steps that are large, where rounding does no
harm, and cancels the formula error instead of shrinking it.

You need the previous lesson.

## Cancel the leading term

Taylor's expansion gives more than the size of the central difference's error.
It gives its shape. Write $D ( h )$ for the central difference with step $h$.
Only even powers of $h$ appear:

$$
D ( h ) = f ' ( x ) + c h^2 + d h^4 + ... .
$$

The numbers $c$ and $d$ are unknown, but they do not depend on $h$. Halve the
step and the $h^2$ term falls to a quarter:

$$
D ( h / 2 ) = f ' ( x ) + c h^2 / 4 + d h^4 / 16 + ... .
$$

Four times the second line minus the first removes $c$:

$$
(4 D ( h / 2 ) - D ( h ))/3 = f ' ( x ) - d h^4 / 4 + ... .
$$

The combination is fourth order. Halving $h$ should now cut its error by 16:

```python
from math import cos, sin


def central(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)


for h in (0.1, 0.05, 0.025):
    d = central(sin, 1, h)
    better = (4 * central(sin, 1, h / 2) - d) / 3
    print(h, f"{abs(d - cos(1)):.1e}", f"{abs(better - cos(1)):.1e}")
```

```text
0.1 9.0e-04 1.1e-07
0.05 2.3e-04 7.0e-09
0.025 5.6e-05 4.4e-10
```

The central error falls by 4 per halving, the combined error by 16. With $h =
0.1$ and four calls to $f$, the combination is as accurate as the central
difference at $h = 0.001$.

## The table

The combined estimate still has an error of the form $d' h^4 + ...$. Two of them
at $h$ and $h / 2$ cancel the $h^4$ term the same way, with 16 in place of 4.
Repeat, and each column removes one more power of $h^2$.

Arrange the estimates in a table. Row $i$ starts with $D ( h / 2^i )$. Each
later entry combines its left neighbour with the entry above that neighbour:

$$
T_(i , j) = T_(i , j - 1) + (T_(i , j - 1) - T_(i - 1 , j - 1))/(4^j - 1) .
$$

For $j = 1$ this is the formula above. Print the error of each entry for $sin$
at 1, starting from the large step 0.4:

```python
from math import cos, sin


def table(f, x, h, levels):
    rows = []
    for i in range(levels):
        step = h / 2**i
        row = [(f(x + step) - f(x - step)) / (2 * step)]
        for j in range(1, i + 1):
            row.append(row[j - 1] + (row[j - 1] - rows[i - 1][j - 1]) / (4**j - 1))
        rows.append(row)
    return rows


for row in table(sin, 1, 0.4, 4):
    print(" ".join(f"{abs(v - cos(1)):.0e}" for v in row))
```

```text
1e-02
4e-03 3e-05
9e-04 2e-06 7e-09
2e-04 1e-07 1e-10 2e-13
```

Down each column the error falls by 4, 16 and 64 per row. Along each row it
drops by orders of magnitude. The corner holds 13 right digits from eight values
of $f$, and the smallest step was 0.05.

**Think.** The best plain central difference used $h = 10^(- 5)$. Why does the
table start from a step as large as 0.4?

<details data-kind="written" data-id="large-first-step">
<summary>Answer</summary>

Rounding adds an error near $epsilon / h$. With steps between 0.4 and 0.05 that
is below $10^(- 14)$, so every entry in the first column is accurate to the
digits its formula allows. The extrapolation removes the formula error, which
large steps make smooth and predictable. Starting from a tiny step would mix
rounding noise into the first column, and the combinations would amplify it.

- Rounding error near $epsilon / h$ is tiny for these large steps.
- The formula error of a large step is smooth and predictable, so extrapolation
  removes it.
- A tiny first step would put rounding noise in the first column, and the
  combinations would amplify it.

</details>

The same idea works for any method whose error is a power series in $h$. The
next two lessons apply it to areas: Simpson's rule is one step of Richardson on
the trapezoid rule.

## Summary

- The central difference's error is $c h^2 + d h^4 + ...$, with constants that
  do not depend on $h$.
- $( 4 D ( h / 2 ) - D ( h ) ) / 3$ cancels the $h^2$ term and is fourth order.
- Repeating gives a table: column $j$ divides by $4^j - 1$, and each column
  gains two orders.
- Large steps keep rounding small, so the table reaches 13 digits where the
  plain difference stops at 11.

## Exercise

Write `richardson(f, x, h, levels)`. It builds the table from central
differences and returns the last entry of the last row.

```exercise
richardson
```
