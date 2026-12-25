# Fast transforms and filters

The DFT costs $N^2$ steps. A second of CD audio has 44 100 samples, which is
about two billion steps. In 1965 Cooley and Tukey published a way to get the
same numbers in about $N log_2 N$ steps, and signal processing changed. This
lesson builds that algorithm, then uses it for the job that pays for it:
removing noise.

You need the DFT lesson and recursion in Python.

## Halving the work

Split the samples into those at even positions and those at odd positions. Each
half is a signal of length $N/2$, with its own DFT, $E_n$ and $O_n$. The full
transform is built from them:

$$
Y_n = E_n + e^(-2 pi i n / N) O_n, quad
Y_(n + N/2) = E_n - e^(-2 pi i n / N) O_n
$$

for $n = 0$ to $N/2 - 1$. The factor $e^(-2 pi i n / N)$ is a "twiddle". One
product with it serves two bins, because the second line only flips a sign. Each
half is then split again, until a single sample is left. A single sample is its
own transform. The halving stops after $log_2 N$ levels, and each level does
$N/2$ products. This needs $N$ to be a power of 2.

## The FFT in code

The function calls itself on the two halves. The counter records every product
with a twiddle.

```python playground
import cmath
from math import pi, sin

count = 0


def fft(samples):
    global count
    size = len(samples)
    if size == 1:
        return list(samples)
    even = fft(samples[0::2])
    odd = fft(samples[1::2])
    bins = [0j] * size
    for n in range(size // 2):
        twist = cmath.exp(-2j * pi * n / size) * odd[n]
        bins[n] = even[n] + twist
        bins[n + size // 2] = even[n] - twist
        count += 1
    return bins


def dft(samples):
    size = len(samples)
    return [
        sum(samples[k] * cmath.exp(-2j * pi * k * n / size) for k in range(size))
        for n in range(size)
    ]


samples = [sin(2 * pi * 3 * k / 16) + 0.5 * sin(2 * pi * 7 * k / 16) for k in range(16)]
slow = dft(samples)
fast = fft(samples)
print("largest difference:", round(max(abs(a - b) for a, b in zip(slow, fast)), 10))

for size in [8, 64, 1024]:
    count = 0
    fft([0.0] * size)
    print(f"N = {size:4d}: DFT {size * size:8d} products, FFT {count:6d} products")
```

```text
largest difference: 0.0
N =    8: DFT       64 products, FFT     12 products
N =   64: DFT     4096 products, FFT    192 products
N = 1024: DFT  1048576 products, FFT   5120 products
```

The two transforms agree. At $N = 1024$ the fast version needs 205 times fewer
products. The gap widens as $N$ grows.

## Filtering noise

Noise spreads over every frequency, but a signal often sits in a few. So
transform the data, zero the bins you do not want, and transform back. Keeping
the bins below a cutoff is a low-pass filter.

Two details matter. A real signal has mirrored bins, $n$ and $N - n$, and a
filter must keep or drop both. The way back is the same sum with the sign of the
exponent flipped, divided by $N$.

Move the cutoff below. The signal is two sines, at 3 and 5 Hz, plus random
noise.

```figure
filter
```

Too low a cutoff cuts into the signal. Too high a cutoff lets noise through. The
error falls to a minimum just above the highest frequency in the signal.

```python playground
import cmath
import random
from math import pi, sin


def dft(samples, sign=-1):
    size = len(samples)
    return [
        sum(samples[k] * cmath.exp(sign * 2j * pi * k * n / size) for k in range(size))
        for n in range(size)
    ]


size = 128
rng = random.Random(4)
clean = [sin(2 * pi * 3 * k / size) + 0.5 * sin(2 * pi * 5 * k / size) for k in range(size)]
noisy = [value + rng.uniform(-1, 1) for value in clean]


def low_pass(samples, cutoff):
    bins = dft(samples)
    size = len(bins)
    for n in range(size):
        if min(n, size - n) > cutoff:
            bins[n] = 0
    return [value.real / size for value in dft(bins, sign=1)]


def rms(a, b):
    return (sum((x - y) ** 2 for x, y in zip(a, b)) / len(a)) ** 0.5


print(f"noisy:        error {rms(noisy, clean):.3f}")
for cutoff in [2, 5, 10, 30]:
    print(f"cutoff {cutoff:2d} Hz: error {rms(low_pass(noisy, cutoff), clean):.3f}")
```

```text
noisy:        error 0.602
cutoff  2 Hz: error 0.802
cutoff  5 Hz: error 0.190
cutoff 10 Hz: error 0.250
cutoff 30 Hz: error 0.469
```

A cutoff of 5 Hz removes about two thirds of the error. A cutoff of 2 Hz costs
more than it saves, because the 3 and 5 Hz sines are gone.

**Think.** The table compares each result with the clean signal. Real data comes
without one. How would you choose the cutoff then?

<details data-kind="written" data-id="blind-cutoff">
<summary>Answer</summary>

Plot $|Y_n|$ before you filter. Random noise makes a floor of about the same
height at every frequency, and the signal stands above it as peaks. Put the
cutoff just past the last peak. Then look at what you removed: it should look
like noise. If a pattern is left in it, the cutoff is too low.

- Look at the spectrum first.
- The signal is the part that stands above a flat noise floor.
- Check that the removed part looks like noise.

</details>

Write the fast transform and the filter.

```exercise
fft
low-pass
```

## Summary

- Even and odd samples have half-size transforms. Two lines of arithmetic merge
  them.
- The FFT takes about $N log_2 N$ products. The DFT takes $N^2$.
- Both give the same numbers.
- A low-pass filter transforms, zeroes bins above a cutoff and its mirror, and
  transforms back.
- The best cutoff sits just above the highest frequency in the signal.

## To go further

Landau, Páez and Bordeianu, chapter 12, walk through the FFT with a butterfly
diagram and bit reversal. They also treat filtering with transforms and noise
reduction by autocorrelation.
