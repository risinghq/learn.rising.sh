# The power spectrum of a noisy signal

A real record is a few weak tones under a lot of noise. The squared DFT of one
record, the periodogram, shows both, and cannot tell them apart. This lesson
shows why, and fixes it by averaging.

You need the DFT, windowing and the FFT from their lessons.

## One record is not enough

The power at frequency $f_m$ is $P_m = |hat(x)_m|^2$. For white noise each bin
is an independent draw from an exponential distribution. Its standard deviation
equals its mean. Taking a longer record gives more bins, not smoother ones. The
scatter stays at 100%.

To cut the scatter, split the record into $K$ pieces, window each one, and
average the $K$ spectra. The scatter falls as $1 / sqrt(K)$. The window
down-weights the ends of each piece, so we overlap the pieces by half to give
those samples weight in the next one. This is Welch's method.

```exercise
segments
```

## What shorter pieces cost

A piece of $L$ samples has bins $r / L$ apart, where $r$ is the sample rate. A
shorter piece means more pieces and a smoother floor, but a coarser grid. We
test it on 8 s of data at 1000 Hz. The signal has two tones, at 100 Hz and 103
Hz, under noise of unit variance. We measure:

- the scatter of the noise floor, between 200 and 400 Hz, as a fraction of its
  mean;
- the height of the 100 Hz tone over the mean floor;
- the number of separate peaks between 95 and 108 Hz.

### Before you run it, guess

Which piece length shows exactly two peaks and the smoothest floor?

1. The whole record, since it has the finest bins.
2. About 1 s, so that 15 pieces average out and the bins are 1 Hz apart.
3. The shortest, 0.5 s, since it averages the most pieces.

<details data-answer="2">
<summary>Result</summary>

Option 2, though 2 s and 4 s pieces also show two peaks. The whole record shows
four peaks, two more than there are tones, and its floor scatters by 100%. At
0.5 s the Hann window is about 4 Hz wide, so the two tones merge into one peak.
The shortest piece that still resolves both tones gives the smoothest floor.

</details>

```python playground
import numpy as np

rate, seconds = 1000, 8
t = np.arange(rate * seconds) / rate
rng = np.random.default_rng(5)
signal = 0.3 * np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 103 * t)
signal = signal + rng.normal(size=t.size)


def welch(x, size):
    hop = size // 2
    window = np.hanning(size + 1)[:-1]
    rows = [x[s : s + size] * window for s in range(0, len(x) - size + 1, hop)]
    power = np.abs(np.fft.rfft(rows, axis=1)) ** 2
    return len(rows), power.mean(axis=0)


print("segment  count  bin width  floor scatter  tone/floor  peaks")
for size in (8000, 4000, 2000, 1000, 500):
    count, power = welch(signal, size)
    freq = np.fft.rfftfreq(size, 1 / rate)
    floor = power[(freq > 200) & (freq < 400)]
    tone = power[np.abs(freq - 100) < 2].max()
    band = (freq > 95) & (freq < 108)
    p, f = power[band], floor.mean()
    peaks = sum(p[i] > 4 * f and p[i] > p[i - 1] and p[i] > p[i + 1] for i in range(1, len(p) - 1))
    print(
        f"{size:7d}  {count:5d}  {rate / size:7.3f} Hz  {floor.std() / floor.mean():12.2f}  {tone / floor.mean():10.1f}  {peaks:5d}"
    )
```

```text
segment  count  bin width  floor scatter  tone/floor  peaks
   8000      1    0.125 Hz          1.00       137.8      4
   4000      3    0.250 Hz          0.56        66.1      2
   2000      7    0.500 Hz          0.39        34.9      2
   1000     15    1.000 Hz          0.26        17.4      2
    500     31    2.000 Hz          0.19         9.2      1
```

**Calculate.** The tones are 3 Hz apart. A Hann window of length $T$ has a main
lobe about $2 / T$ wide, from the windowing lesson. What is the longest piece
that could not resolve them? Give the limit in seconds.

<details data-kind="number" data-answer="0.67" data-rel=".02">
<summary>Answer</summary>

Resolving needs $2 / T < 3$ Hz, so $T > 0.67$ s. A piece of 0.5 s fails and a
piece of 1 s works, which matches the table.

</details>

## What the table shows

- A single periodogram has a floor that scatters by its own mean, whatever the
  length.
- Averaging $K$ pieces cuts the scatter roughly as $1 / sqrt(K)$.
- The cost is resolution. Bin width is the sample rate over the piece length.
- Choose the piece length by the closest pair of tones you must separate.
- Noise spikes in a single periodogram look like tones. Averaging removes them.
