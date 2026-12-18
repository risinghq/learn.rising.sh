import numpy as np


def shot_noise(value, shots, rng):
    """Return the estimate of an expectation value `value` from `shots` measurements of ±1."""
    plus = rng.binomial(shots, (1 + value) / 2)
    return 2 * plus / shots - 1


rng = np.random.default_rng(0)
print([shot_noise(1.0, 400, rng) for _ in range(3)])
print([shot_noise(0.0, 400, rng) for _ in range(3)])
