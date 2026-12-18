# Alias

In `alias.py`, write `alias(freq, rate)`.

A tone of `freq` Hz is sampled `rate` times a second. Return the frequency in Hz
that its samples seem to have, between 0 and `rate / 2`. Return a float.

The tone folds back around each multiple of `rate`. For `freq = 20` and
`rate = 32` the answer is 12.0. For `freq = 27` and `rate = 32` it is 5.0. For
`freq = 5` it stays 5.0.
