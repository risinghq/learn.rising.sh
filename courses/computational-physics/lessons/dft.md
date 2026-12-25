# The discrete Fourier transform

A microphone does not hand you a smooth curve. It hands you numbers, one every
fraction of a millisecond. The discrete Fourier transform, the DFT, takes those
samples and tells you which frequencies they hold. This lesson writes it in a
few lines, then shows its three limits: resolution, aliasing and leakage.

You need complex numbers in Python and the sine series from the last lesson.

## Samples in, frequencies out

Take $N$ samples $y_k$ of a signal, one every $1/R$ seconds, where $R$ is the
sample rate. The DFT is a list of $N$ complex numbers:

$$
Y_n = sum_(k=0)^(N-1) y_k e^(-2 pi i k n / N)
$$

The size $|Y_n|$ says how much of the frequency $n$ cycles per recording the
signal holds. The angle of $Y_n$ says where that wave starts. Slide the tone
below. The bars show $|Y_n|$ for $n = 0$ to 16.

```figure
dft-spectrum
```

At 5 Hz one bar stands and the rest are flat. At 5.5 Hz the bar spreads over its
neighbours. Above 16 Hz the tallest bar moves back down. Both effects come back
below.

## The transform in code

The sum is a double loop: $N$ values of $n$, and $N$ terms in each. That is
$N^2$ multiplications. A sine of exactly 5 cycles in 32 samples should give two
bins, 5 and 27, which is $32 - 5$.

```python playground
import cmath
import math


def dft(y):
    n = len(y)
    return [sum(y[k] * cmath.exp(-2j * math.pi * k * m / n) for k in range(n)) for m in range(n)]


samples = [math.sin(2 * math.pi * 5 * k / 32) for k in range(32)]
spectrum = dft(samples)
for m, value in enumerate(spectrum):
    if abs(value) > 0.001:
        print(f"bin {m:2d}: size {abs(value):.4f}")
```

```text
bin  5: size 16.0000
bin 27: size 16.0000
```

The size is $N/2 = 16$ because a real sine is half of $e^(i omega t)$ and half
of $e^(-i omega t)$. Each half lands in its own bin. The bin at $N - n$ is the
mirror of the bin at $n$. For a real signal it holds no new information, so we
only look at $n$ up to $N/2$.

## Resolution

The bins are $1/T$ apart, where $T$ is the length of the recording. A one second
recording tells apart tones 1 Hz apart. To split two tones 0.1 Hz apart you need
ten seconds. Adding zeros to the end does not help. It draws the same curve with
more points, and it holds no new information.

## Leakage

A tone that fits a whole number of cycles in the window lands in one bin. A tone
that does not fit has a jump where the end meets the start, as if the signal
were repeated. That jump spreads over all the bins.

```python playground
import cmath
import math


def dft(y):
    n = len(y)
    return [sum(y[k] * cmath.exp(-2j * math.pi * k * m / n) for k in range(n)) for m in range(n)]


for cycles in [5, 5.5]:
    samples = [math.sin(2 * math.pi * cycles * k / 32) for k in range(32)]
    sizes = [abs(v) for v in dft(samples)[:9]]
    print(f"{cycles} cycles:", " ".join(f"{s:5.2f}" for s in sizes))
```

```text
5 cycles:  0.00  0.00  0.00  0.00  0.00 16.00  0.00  0.00  0.00
5.5 cycles:  1.67  1.73  1.95  2.45  3.74 10.48  9.94  3.19  1.87
```

The 5.5 cycle tone has no single bin. The peak is split between bins 5 and 6,
and a tail runs on either side. A window function, which fades the signal in and
out, trades a wider peak for a smaller tail.

## Aliasing

With $R$ samples a second, the highest frequency the samples can hold is $R/2$.
A faster tone gives the same samples as a slower one, so the DFT reports the
slower one. The reported frequency is the real one folded back around a multiple
of $R$.

```python playground
import cmath
import math


def dft(y):
    n = len(y)
    return [sum(y[k] * cmath.exp(-2j * math.pi * k * m / n) for k in range(n)) for m in range(n)]


def strongest(freq, rate, seconds):
    count = int(rate * seconds)
    samples = [math.sin(2 * math.pi * freq * k / rate) for k in range(count)]
    sizes = [abs(v) for v in dft(samples)[: count // 2 + 1]]
    return sizes.index(max(sizes)) / seconds


print("tone sampled at 32 Hz for 1 second")
for freq in [5, 12, 20, 27, 32]:
    print(f"{freq:2d} Hz looks like {strongest(freq, 32, 1):.1f} Hz")
print("5.5 Hz tone, longer recording")
for seconds in [1, 2, 4]:
    print(f"{seconds} s: peak at {strongest(5.5, 32, seconds):.2f} Hz")
```

```text
tone sampled at 32 Hz for 1 second
 5 Hz looks like 5.0 Hz
12 Hz looks like 12.0 Hz
20 Hz looks like 12.0 Hz
27 Hz looks like 5.0 Hz
32 Hz looks like 0.0 Hz
5.5 Hz tone, longer recording
1 s: peak at 5.00 Hz
2 s: peak at 5.50 Hz
4 s: peak at 5.50 Hz
```

A 20 Hz tone sampled at 32 Hz shows up at 12 Hz, since $32 - 20 = 12$. A 27 Hz
tone shows up at 5 Hz. At 32 Hz every sample lands on the same phase, so the
signal looks constant and the tone shows up at 0. A wheel in a film that seems
to turn backwards is aliased in the same way. The fix is to filter out
frequencies above $R/2$ before sampling, since afterwards it is too late.

The last lines show the other limit. With 1 second of samples a 5.5 Hz tone
reads as 5 Hz. Record for 2 seconds and the bins are 0.5 Hz apart, so 5.5 Hz has
its own bin. A short window makes a wide peak.

**Calculate.** You do not know a tone's frequency in advance. How many seconds
must you record so that the nearest bin is always within 0.05 Hz of it?

<details data-kind="number" data-answer="10" data-rel=".01">
<summary>Answer</summary>

Bins are $1/T$ apart, so the nearest one is at most $1/(2 T)$ away. Setting
$1/(2 T) = 0.05$ gives $T = 10$ s. A faster sample rate does not help: it adds
bins at the top of the range and leaves the spacing alone.

</details>

## Practice

Write the transform, find the strongest frequency, and predict an alias.

```exercise
dft
peak-frequency
alias
```

## Summary

- The DFT turns $N$ samples into $N$ frequency bins in $N^2$ steps.
- For a real signal the bins above $N/2$ mirror the bins below.
- Bins are $1/T$ apart. Only a longer recording sharpens them.
- A tone that does not fit the window leaks into its neighbours.
- A tone above half the sample rate folds back down.

## To go further

Landau, Páez and Bordeianu, chapter 12, define the same sum, explain aliasing
and the Nyquist limit, and use Fourier tools to reduce noise in a signal.
