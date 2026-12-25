# Windowing and the uncertainty relation

The DFT assumes the record repeats forever. A record that ends mid-wave breaks
that assumption, and the spectrum pays for it. This lesson measures the cost,
cuts it with a window, and finds the price of the cure.

You need the DFT, bins and leakage from the DFT lesson.

## Where the leakage comes from

Take 256 samples of a sine. If the record holds a whole number of cycles, the
last sample joins smoothly to the first, and the power lands in one bin. If it
holds 20.5 cycles, the repeated record has a jump at every seam. A jump has
power at all frequencies, so power spreads to every bin.

A window $w_k$ multiplies the record before the transform. It goes to zero at
both ends, so the seam has no jump. The Hann window is

$$
w_k = 1/2 - 1/2 cos (2 pi k / N)
$$

```exercise
hann-window
```

## Leakage with and without a window

We measure far leakage: the largest bin above bin 60, divided by the peak. The
Blackman window adds a second cosine, $0.42 - 0.5 cos(2 pi k / N) + 0.08 cos(4
pi k / N)$.

### Before you run it, guess

For 20.5 cycles, how much does the Hann window cut the far leakage?

1. By a factor of 2, since it halves the signal at the edges.
2. By about 10.
3. By more than 1000.

<details data-answer="3">
<summary>Result</summary>

Option 3. The far leakage falls from $7.5 times 10^(-3)$ to $5.4 times 10^(-6)$,
a factor of about 1400. Blackman gains another factor of 2.5. For a whole number
of cycles no window is needed, and all three give noise at the level of rounding
error.

</details>

```python playground
import numpy as np

N = 256
k = np.arange(N)
windows = {
    "none": np.ones(N),
    "hann": 0.5 - 0.5 * np.cos(2 * np.pi * k / N),
    "blackman": 0.42 - 0.5 * np.cos(2 * np.pi * k / N) + 0.08 * np.cos(4 * np.pi * k / N),
}

print("cycles  window    far leakage")
for cycles in (20.0, 20.5):
    signal = np.sin(2 * np.pi * cycles * k / N)
    for name, w in windows.items():
        spectrum = np.abs(np.fft.rfft(signal * w))
        far = spectrum[60:].max() / spectrum.max()
        shown = "< 1e-12" if far < 1e-12 else f"{far:.1e}"
        print(f"{cycles:6.1f}  {name:8s}  {shown}")
```

```text
cycles  window    far leakage
  20.0  none      < 1e-12
  20.0  hann      < 1e-12
  20.0  blackman  < 1e-12
  20.5  none      7.5e-03
  20.5  hann      5.4e-06
  20.5  blackman  2.2e-06
```

## What the window costs

The window is not free. It narrows the part of the record that counts, so each
line gets wider. Two tones close in frequency can then merge. Leakage hides a
weak tone; a wide line hides a close one. You choose which problem is worse.

Here a strong tone of 50.5 cycles sits next to a weak tone, $10^(-3)$ times as
large, at 65 cycles. We measure the strong tone's leakage at the weak tone's
bin.

```python playground
import numpy as np

N = 512
k = np.arange(N)
strong = np.sin(2 * np.pi * 50.5 * k / N)
weak = 1e-3 * np.sin(2 * np.pi * 65 * k / N)
hann = 0.5 - 0.5 * np.cos(2 * np.pi * k / N)

for name, w in (("none", np.ones(N)), ("hann", hann)):
    both = np.abs(np.fft.rfft((strong + weak) * w))
    alone = np.abs(np.fft.rfft(strong * w))
    top = both.max()
    print(
        f"{name:5s} leakage at the weak tone {alone[64:67].max() / top:.1e}, weak tone {1e-3:.0e}"
    )
```

```text
none  leakage at the weak tone 3.3e-02, weak tone 1e-03
hann  leakage at the weak tone 1.5e-04, weak tone 1e-03
```

Without a window the leakage is $3.3 times 10^(-2)$, thirty times larger than
the weak tone, so the weak tone cannot be seen. With the Hann window the leakage
is $1.5 times 10^(-4)$, and the weak tone stands about seven times above it.

## Time and frequency widths

A record of length $T$ cannot give a line narrower than about $1 / T$. A longer
record is the only way to separate closer tones. The width times the record
length stays fixed:

$$
Delta f dot T tilde.eq "constant"
$$

We sample at 64 Hz and keep a sine at 10.25 Hz, with a Hann window. The width is
the number of bins above half the peak, times $f_s / N$.

```python playground
import numpy as np

rate = 64
for seconds in (1, 2, 4, 8):
    n = rate * seconds
    k = np.arange(n)
    hann = 0.5 - 0.5 * np.cos(2 * np.pi * k / n)
    signal = np.sin(2 * np.pi * 10.25 * k / rate)
    spectrum = np.abs(np.fft.rfft(signal * hann))
    bins = int((spectrum > spectrum.max() / 2).sum())
    width = bins * rate / n
    print(f"T = {seconds} s  width {width:.2f} Hz  width x T = {width * seconds:.1f}")
```

```text
T = 1 s  width 2.00 Hz  width x T = 2.0
T = 2 s  width 1.00 Hz  width x T = 2.0
T = 4 s  width 0.50 Hz  width x T = 2.0
T = 8 s  width 0.25 Hz  width x T = 2.0
```

The width falls in step with $T$. The product is 2 for the Hann window. The
number depends on the window, but the fixed product does not. This is the
uncertainty relation: a signal short in time is wide in frequency.

**Calculate.** You need to separate two tones $0.5$ Hz apart, with a Hann window
whose width is $2 / T$. How long must the record be, in seconds?

<details data-kind="number" data-answer="4">
<summary>Answer</summary>

The width must be below $0.5$ Hz, so $2 / T < 0.5$, and $T > 4$ s.

</details>

## What the tables show

- A record with a whole number of cycles needs no window.
- A record cut mid-cycle leaks to every bin. The Hann window cuts that by about
  1400 times.
- A window trades leakage for a wider line. Blackman cuts leakage further and
  widens more.
- The product of line width and record length is fixed. Only a longer record
  gives a sharper line.
