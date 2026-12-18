# Hints

1. The spacing is `dx = x[1] - x[0]`.
2. `np.fft.fftfreq(len(x), d=dx)` returns frequencies in cycles per unit length.
   Multiply by `2 * np.pi` to get the wave number `k`.
3. The potential factor is the same in step 1 and step 3. Build it once.
4. `np.fft.ifft` returns a complex array. Do not take its real part.
