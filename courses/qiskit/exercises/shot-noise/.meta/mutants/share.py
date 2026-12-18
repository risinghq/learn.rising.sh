def shot_noise(value, shots, rng):
    return rng.binomial(shots, (1 + value) / 2) / shots
