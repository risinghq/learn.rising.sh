def step(mu, x):
    return mu * x * (1 - x)


def cycle_length(mu):
    x = 0.2
    for _ in range(20000):
        x = step(mu, x)
    start = x
    for p in range(1, 33):
        x = step(mu, x)
        if abs(x - start) < 1e-6:
            return p
    return 32
