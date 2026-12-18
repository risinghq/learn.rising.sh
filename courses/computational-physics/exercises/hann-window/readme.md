# Hann window

In `hann_window.py`, write `hann_window(samples)`. The file already imports
`cos` and `pi`.

Return a new list: each sample multiplied by the Hann weight

$$
w_k = 1/2 - 1/2 cos (2 pi k / N)
$$

where $k$ is the sample's position, counting from 0, and $N$ is the number of
samples. The first weight is 0 and the weight peaks at $k = N / 2$. Divide by
$N$, not by $N - 1$: the window is one period of the cosine, so the record can
repeat without a seam.

Do not change the list you are given.
