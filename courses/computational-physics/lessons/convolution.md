# Convolution and correlation

A filter, a blur and an echo are the same operation. Each replaces every sample
by a weighted sum of its neighbours. This lesson defines that sum, proves the
shortcut the FFT gives, and uses it to find a delay buried in noise.

You need the DFT and the FFT filter from their lessons.

## The sum

The convolution of a signal $x$ with a kernel $h$ is

$$
y_n = sum_k x_k h_(n - k)
$$

The kernel is flipped, then slid along the signal. A kernel of two weights
$(1/2, 1/2)$ averages each sample with its neighbour. A kernel of a single one
at position $d$ delays the signal by $d$ samples.

```exercise
convolve
```

The output has $N + M - 1$ samples for an $N$-sample signal and an $M$-sample
kernel. The extra samples are the ramp where the kernel only partly overlaps.

## The convolution theorem

The DFT turns a convolution into a product:

$$
hat(y)_m = hat(x)_m hat(h)_m
$$

So we can transform both, multiply, and transform back. The catch is the length.
The DFT treats both records as periodic, so it computes a circular convolution,
and the tail of the output wraps around onto the start. We avoid it by padding
both records with zeros to at least $N + M - 1$ samples.

### Before you run it, guess

We convolve 200 samples with a 50-sample kernel. What happens when we skip the
padding and transform at length 200?

1. The result is the same, only 49 samples shorter.
2. The first 49 samples are wrong and the other 150 are correct.
3. Every sample is wrong by a small amount.

```python playground
import numpy as np

rng = np.random.default_rng(3)
a = rng.normal(size=200)
b = rng.normal(size=50)
direct = np.convolve(a, b)
n = len(a) + len(b) - 1


def fft_convolve(a, b, size):
    return np.fft.irfft(np.fft.rfft(a, size) * np.fft.rfft(b, size), size)


padded = fft_convolve(a, b, n)
print(
    f"padded to {n}: max difference {'< 1e-12' if np.abs(padded - direct).max() < 1e-12 else 'large'}"
)
wrapped = fft_convolve(a, b, len(a))
print(f"no padding, size {len(a)}: result has {len(wrapped)} samples, direct has {len(direct)}")
head = np.abs(wrapped[len(b) :] - direct[len(b) : len(a)]).max()
print(f"samples {len(b)} to {len(a) - 1} still agree: {'yes' if head < 1e-12 else 'no'}")
print(
    f"first {len(b) - 1} samples agree: {'yes' if np.abs(wrapped[: len(b) - 1] - direct[: len(b) - 1]).max() < 1e-12 else 'no'}"
)
```

```text
padded to 249: max difference < 1e-12
no padding, size 200: result has 200 samples, direct has 249
samples 50 to 199 still agree: yes
first 49 samples agree: no
```

<details>
<summary>Result</summary>

Option 2. The last 49 samples of the true result wrap around and land on the
first 49 samples. The samples from 50 to 199 saw the kernel fully inside the
record, so they are right. With padding, all 249 samples match the direct sum to
rounding error.

</details>

## Why bother

The direct sum costs $N M$ multiplications. The FFT route costs three transforms
of order $N log_2 N$. We compare the two for kernels as long as the signal.

```python playground
from math import log2

print("      N    direct (N^2)  FFT (3 N log2 N)  ratio")
for power in (8, 10, 12, 14, 16, 18):
    n = 2**power
    direct = n * n
    fft = 3 * n * log2(2 * n)
    print(f"{n:7d}  {direct:14.2e}  {fft:16.2e}  {direct / fft:6.0f}")
```

```text
      N    direct (N^2)  FFT (3 N log2 N)  ratio
    256        6.55e+04          6.91e+03       9
   1024        1.05e+06          3.38e+04      31
   4096        1.68e+07          1.60e+05     105
  16384        2.68e+08          7.37e+05     364
  65536        4.29e+09          3.34e+06    1285
 262144        6.87e+10          1.49e+07    4599
```

**Calculate.** A filter has a 4096-sample kernel and acts on a 4096-sample
record. Using the table, about how many times fewer operations does the FFT
route need?

<details data-kind="number" data-answer="105" data-rel=".05">
<summary>Answer</summary>

About 105 times fewer. The table's row for $N = 4096$ gives $1.68 times 10^7$
direct multiplications against $1.60 times 10^5$ for the FFT. For a 3-point
kernel the direct sum wins, because $N M$ is only $3 N$.

</details>

## Correlation finds a delay

Correlation is a convolution without the flip. It measures how well a copy of
the kernel, shifted by a lag, matches the signal. The lag where the match peaks
is the delay. In the transform domain the flip becomes a complex conjugate:

$$
hat(c)_m = hat(x)_m overline(hat(h)_m)
$$

We send a pulse, receive an echo delayed by 137 samples, and add noise. We
correlate the received record with the pulse and read the lag of the peak.

```python playground
import numpy as np

n = 1024
delay = 137
t = np.arange(n)
pulse = np.exp(-(((t - 100) / 12.0) ** 2)) * np.cos(0.4 * (t - 100))
probe = np.zeros(n)
probe[:200] = pulse[:200]
echo = np.roll(pulse, delay)
rng = np.random.default_rng(11)

for noise in (0.1, 0.5, 1.0, 2.0):
    received = echo + noise * rng.normal(size=n)
    size = 2 * n
    corr = np.fft.irfft(np.fft.rfft(received, size) * np.conj(np.fft.rfft(pulse, size)), size)
    lag = int(np.argmax(corr[:n]))
    print(f"noise {noise:3.1f}  peak lag {lag}")
```

```text
noise 0.1  peak lag 137
noise 0.5  peak lag 136
noise 1.0  peak lag 136
noise 2.0  peak lag 28
```

The lag is exact at low noise. At noise 0.5 and 1.0 it is off by one sample,
because the oscillation inside the pulse makes neighbouring lags nearly as good
as the true one. At noise 2.0 the peak sits at lag 28, nowhere near the echo.

## What the tables show

- The kernel is flipped. An impulse reproduces the kernel, in order.
- A convolution of $N$ and $M$ samples has $N + M - 1$ samples.
- The FFT gives a circular convolution. Pad to $N + M - 1$ to get the linear
  one.
- For long kernels the FFT route needs hundreds of times fewer operations.
- Correlation is convolution with a conjugate. Its peak is the delay.
- Noise breaks the peak. Past a limit, the biggest lag is not the true one.
