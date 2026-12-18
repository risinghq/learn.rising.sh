from math import log


def step(mu, x):
    return mu * x * (1 - x)


def lyapunov(mu):
    x = 0.2
    for _ in range(500):
        x = step(mu, x)
    total = 0.0
    for _ in range(20000):
        x = step(mu, x)
        total += log(abs(mu * (1 - 2 * x)))
    return round(total / 20500, 3)
