# Average only what can shrink

Complete `informative_difference(ideal, noisy)`. Both are lists of expectation
values, one per observable. Return the mean absolute difference as a percentage,
using only the observables whose ideal value is not 0.

Treat an ideal value below `1e-9` in absolute value as 0. If every ideal value
is 0, return `None`: the analysis says nothing about the noise.

With `ideal = [1, 0, -1, 0]` and `noisy = [0.9, 0, -0.8, 0]` it returns 15.0.
The plain mean would report 7.5.
