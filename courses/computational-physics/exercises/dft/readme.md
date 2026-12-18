# The DFT

In `dft.py`, write `dft(samples)`. The file already imports `cmath` and `pi`.

Return the list of $N$ complex numbers

$$ Y_n = sum_(k=0)^(N-1) y_k e^(-2 pi i k n / N) $$

for $n = 0$ to $N - 1$. Do not use a library transform.

For `[1, 0, 0, 0]` every bin is 1. For `[1, 1, 1, 1]` the answer is
`[4, 0, 0, 0]`.
