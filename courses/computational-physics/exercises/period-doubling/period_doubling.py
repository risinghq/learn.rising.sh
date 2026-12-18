def step(mu, x):
    return mu * x * (1 - x)


def period(mu, limit=64):
    x = 0.2
    for _ in range(20000):
        x = step(mu, x)
    start = x
    for p in range(1, limit + 1):
        x = step(mu, x)
        if abs(x - start) < 1e-4:
            return p
    return 0


def doubling_point(p, lo, hi):
    return lo


print(doubling_point(1, 2.8, 3.1))
