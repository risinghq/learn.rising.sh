# The bootstrap

The error of a mean has a formula. The error of a median, a percentile or a
fitted exponent has none that is easy. The bootstrap gives all of them with one
loop. We treat the data as the population and sample from it.

You need the error propagation lesson. We draw indices with `rng.integers`.

## Resample with replacement

We have $N$ points. We draw $N$ points from them, each time from the whole set.
A point can appear twice and another not at all. This is one bootstrap sample.
We compute the statistic on it, and we repeat several thousand times. The spread
of the results is the error of the statistic.

```exercise
bootstrap-error
```

The sample must have $N$ points, because the spread of a statistic depends on
$N$. A half-size sample gives an error too large by $sqrt(2)$.

## A skewed sample

We draw 60 points from an exponential distribution with mean 2. It is skewed, so
a Gaussian rule of thumb is a poor guide. We bootstrap three statistics with
4000 resamples.

```python playground
import numpy as np

rng = np.random.default_rng(12)
data = rng.exponential(2.0, 60)
n = data.size
draw = np.random.default_rng(0)

samples = data[draw.integers(0, n, size=(4000, n))]
for name, f in (
    ("mean", np.mean),
    ("median", np.median),
    ("90th percentile", lambda d: np.percentile(d, 90)),
):
    values = np.array([f(s) for s in samples])
    print(f"{name:16s} {f(data):6.3f} +- {values.std():5.3f}")

print(f"formula for the mean: {data.std(ddof=1) / np.sqrt(n):.3f}")
```

```text
mean              2.197 +- 0.261
median            1.570 +- 0.256
90th percentile   4.804 +- 1.062
formula for the mean: 0.266
```

For the mean, the bootstrap error 0.261 matches the formula 0.266, so the method
passes its one check. The median has a similar error. The 90th percentile is
four times as uncertain, because it rests on the few points in the tail. No
formula in this lesson gives that number, and the loop did.

### Before you run it, guess

The bootstrap treats the sample as the truth. If the 60 points happen to
under-sample the tail, what does the bootstrap error of the 90th percentile do?

1. It warns us. It comes out large.
2. It comes out too small.
3. It is unaffected.

<details data-answer="2">
<summary>Result</summary>

Option 2. Every resample draws from the same 60 points, so it cannot show tail
values the sample missed. The bootstrap quantifies sampling noise. It does not
repair a sample that is biased or too small to cover the distribution.

</details>

**Calculate.** The bootstrap needs about 1000 resamples for a stable error. The
error of the error is about $1 slash sqrt(2 B)$ for $B$ resamples. What is it
for $B = 4000$?

<details data-kind="number" data-answer="0.011" data-rel=".05">
<summary>Answer</summary>

$1 slash sqrt(8000) approx 0.011$, about 1 percent. The 0.261 is good to the
second digit. More resamples sharpen the bootstrap, not the data. Only more data
improves the answer.

</details>

## What the table shows

- The bootstrap error of a statistic is the spread of that statistic across
  resamples of the data.
- It agrees with the formula for the mean and works for statistics with no
  formula.
- It cannot see what the sample missed. It is not a cure for small data.
