from math import log


def step(mu, x):
    return mu * x * (1 - x)


def lyapunov(mu):
    return 0.0


print(lyapunov(2.8))
