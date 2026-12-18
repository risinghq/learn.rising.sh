def step(mu, x):
    return mu * x * (1 - x)


def attractor(mu):
    x = 0.2
    for _ in range(2000):
        x = step(mu, x)
    seen = []
    for _ in range(64):
        x = step(mu, x)
        if round(x, 4) not in seen:
            seen.append(round(x, 4))
    return seen
