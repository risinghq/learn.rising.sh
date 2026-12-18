def shot_noise(value, shots, rng):
    plus = rng.binomial(shots, (1 - value) / 2)
    return 2 * plus / shots - 1
