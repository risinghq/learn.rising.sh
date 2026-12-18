def step(mu, x):
    return mu * x * (1 - x)


def cycle_length(mu):
    x = 0.2
    start = x
    for p in range(1, 33):
        x = step(mu, x)
        if abs(x - start) < 1e-6:
            return p
    return 0
