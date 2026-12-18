def step(mu, x):
    return mu * x * (1 - x)


def attractor(mu):
    x = 0.2
    for _ in range(2000):
        x = step(mu, x)
    return [round(x, 4)]
