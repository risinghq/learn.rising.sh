# Convolve

In `convolve.py`, write `convolve(signal, kernel)`.

Return the full linear convolution as a list:

$$
y_n = sum_k "signal"_k dot "kernel"_(n - k)
$$

The sum runs over every $k$ where both indices exist. The result has
`len(signal) + len(kernel) - 1` entries. Start at $n = 0$ and end at the last
$n$ where the two lists still overlap by one sample.

The kernel is flipped, not just slid along: `convolve([1, 2], [3, 4])` gives
`[3, 10, 8]`.
