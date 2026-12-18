def step(mu, x):
    return mu * x * (1 - x)


def attractor(mu):
    x = 0.2
    seen = set()
    for _ in range(64):
        x = step(mu, x)
        seen.add(round(x, 4))
    return sorted(seen)
