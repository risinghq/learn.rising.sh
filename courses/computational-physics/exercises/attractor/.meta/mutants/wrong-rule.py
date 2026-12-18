def step(mu, x):
    return mu * x * (1 - x * x)


def attractor(mu):
    x = 0.2
    for _ in range(2000):
        x = step(mu, x)
    seen = set()
    for _ in range(64):
        x = step(mu, x)
        seen.add(round(x, 4))
    return sorted(seen)
