# FFT

In `fft.py`, write `fft(samples)`. The file already imports `cmath` and `pi`.

Return the DFT of `samples` as a list of complex numbers. The length is a power
of 2. Use recursion:

- A list of one sample is its own transform.
- Otherwise transform the even-position samples and the odd-position samples,
  then merge: $Y_n = E_n + w O_n$ and $Y_(n + N/2) = E_n - w O_n$, where $w =
  e^(-2 pi i n / N)$.

Do not call a library transform or loop over all $N^2$ pairs.
