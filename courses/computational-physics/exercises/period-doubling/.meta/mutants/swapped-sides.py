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
    for _ in range(30):
        mid = (lo + hi) / 2
        if period(mid) <= p:
            hi = mid
        else:
            lo = mid
    return round(lo, 3)
