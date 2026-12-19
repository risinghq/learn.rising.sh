# Roundoff: when a computer's sums go wrong

Every lesson so far assumed that arithmetic is exact. It is not. A float keeps
about 16 digits, and a long run can lose most of them. This lesson shows two
ways that happens and what to do about each.

You need the idea of an error that adds up from the convergence lesson.

## Adding small numbers to a large one

A float has a fixed number of digits. When you add a tiny number to a large sum,
the low digits of the tiny one fall off. Add $0.1$ a million times:

```python playground
import math

N = 1_000_000
terms = [0.1] * N


def naive(xs):
    total = 0.0
    for x in xs:
        total += x
    return total


def kahan(xs):
    total, lost = 0.0, 0.0
    for x in xs:
        y = x - lost
        t = total + y
        lost = (t - total) - y
        total = t
    return total


exact = math.fsum(terms)
print(f"fsum   {exact:.10f}")
print(f"naive  {naive(terms):.10f}   error = {abs(naive(terms) - exact):.2e}")
print(f"kahan  {kahan(terms):.10f}   error = {abs(kahan(terms) - exact):.2e}")
```

```text
fsum   100000.0000000000
naive  100000.0000013329   error = 1.33e-06
kahan  100000.0000000000   error = 0.00e+00
```

The naive sum is wrong by $1.3 times 10^(-6)$. Each addition loses a little, and
the losses all point the same way. For $10^9$ terms the error would be large
enough to see in the answer.

The fix is **Kahan summation**. Keep a second number, `lost`, that holds what
the last addition dropped. Feed it back into the next term.

1. `y = x - lost`: correct the new term by the earlier loss.
2. `t = total + y`: add. The low digits of `y` may fall off here.
3. `lost = (t - total) - y`: what the add really added, minus what you meant to
   add. This is what fell off.
4. `total = t`.

```exercise
kahan-sum
```

The Kahan result matches `math.fsum`, which is exact to the last bit.

### Before you run it, guess

What happens if you sum a million terms of $10^(-16)$ onto a starting 1.0 in a
loop with a naive sum?

1. The answer is $1 + 10^(-10)$.
2. The answer is 1.0 exactly.
3. The answer is a bit above $1 + 10^(-10)$.

<details data-answer="2">
<summary>Result</summary>

The second. A float near 1 has spacing $2.2 times 10^(-16)$, so adding
$10^(-16)$ rounds back to 1.0 every time. All million terms vanish. Kahan keeps
them in `lost` until they add up to something the sum can hold.

</details>

## Subtracting nearly equal numbers

The second kind is **cancellation**. Take $(1 - cos x) / x^2$, which tends to
$1/2$ for small $x$:

```python playground
import math

for x in (1e-2, 1e-4, 1e-6, 1e-8, 1e-10):
    naive = (1 - math.cos(x)) / x**2
    stable = 2 * math.sin(x / 2) ** 2 / x**2
    print(f"x = {x:.0e}   (1 - cos x)/x^2 = {naive:.10f}   2 sin^2(x/2)/x^2 = {stable:.10f}")
```

```text
x = 1e-02   (1 - cos x)/x^2 = 0.4999958333   2 sin^2(x/2)/x^2 = 0.4999958333
x = 1e-04   (1 - cos x)/x^2 = 0.4999999970   2 sin^2(x/2)/x^2 = 0.4999999996
x = 1e-06   (1 - cos x)/x^2 = 0.5000444503   2 sin^2(x/2)/x^2 = 0.5000000000
x = 1e-08   (1 - cos x)/x^2 = 0.0000000000   2 sin^2(x/2)/x^2 = 0.5000000000
x = 1e-10   (1 - cos x)/x^2 = 0.0000000000   2 sin^2(x/2)/x^2 = 0.5000000000
```

At $x = 10^(-8)$ the naive form returns 0. $cos x$ is within $5 times 10^(-17)$
of 1, so the subtraction leaves no digits at all. The stable form comes from an
identity, $1 - cos x = 2 sin^2(x slash 2)$, and subtracts nothing.

This is the same cancellation that limited the derivative step in the numerical
methods course: a smaller $h$ makes the truncation error smaller and the
roundoff error larger.

**Think.** A leapfrog run adds $v thin Delta t$ to $x$ a billion times. Which of
the two problems does it face, and what would you do?

<details data-kind="written" data-id="billion-adds">
<summary>Answer</summary>

The first. $x$ grows large while each increment $v thin Delta t$ stays small, so
low digits fall off every step. Keep $x$ as a sum with a compensation term, or
work in `float64` and keep the run short enough that the loss stays below the
error of the method.

- It faces the first problem: small increments lost against a large $x$.
- Compensated summation keeps the lost low digits.
- Or keep the run short enough that the loss stays below the method's error.

</details>

## To think about

- Rounding errors behave like a random walk when their signs vary. How would the
  naive sum's error grow with $N$ then, and why is it worse here?
- Why does `numpy.sum` add pairwise and lose less than a plain loop?
- When is a formula with a cancellation worth rewriting?

## Summary

- A float has about 16 digits. Adding a small number to a large one loses its
  low digits.
- Kahan summation keeps what each add drops and feeds it into the next.
- Subtracting two nearly equal numbers leaves few correct digits. Rewrite the
  formula so it does not subtract.
- Roundoff and truncation error trade against each other: a smaller step is not
  always better.

To go further on your own:

- Sum the series for $pi^2 / 6$ forward and backward. Which order is more exact?
- Find another expression in this course that cancels for small arguments.
