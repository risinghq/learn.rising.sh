# Hints

1. `np.fft.fft2` transforms both axes. `np.fft.fftfreq(n)` gives the frequencies
   in cycles per sample.
2. The five-point difference multiplies a Fourier mode by
   `-(2 - 2 cos kx) - (2 - 2 cos ky)`, with `k = 2 pi * frequency`. It is not
   `-(kx**2 + ky**2)`.
3. Divide the transform of `rho` by `(2 - 2 cos kx) + (2 - 2 cos ky)`. The zero
   mode divides by zero: set it to zero in the result.
4. `np.fft.ifft2(...).real` gives the potential. `ky` runs along axis 0 and `kx`
   along axis 1.
