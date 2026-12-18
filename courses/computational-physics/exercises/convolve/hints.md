# Hints

1. Make `result = [0.0] * (len(signal) + len(kernel) - 1)`.
2. Each pair `signal[i]` and `kernel[j]` adds to `result[i + j]`.
3. Two loops, one over `i` and one over `j`, cover every pair once.
4. Do not wrap the index around. The output is longer than either input.
