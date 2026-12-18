import numpy as np


def shot_noise(value, shots, rng):
    """Return the estimate of an expectation value `value` from `shots` measurements of ±1."""
    # TODO: draw how many shots read +1 with rng.binomial, then average the ±1 readings
    return 0.0


rng = np.random.default_rng(0)
print([shot_noise(1.0, 400, rng) for _ in range(3)])
print([shot_noise(0.0, 400, rng) for _ in range(3)])
