import math


def final_error(method, dt):
    if method not in ("euler", "leapfrog"):
        raise ValueError(f"unknown method {method!r}")
    x, v = 1.0, 0.0
    for _ in range(round(1 / dt)):
        x, v = x + dt * v, v - dt * x
    return abs(x - math.cos(1))


print(final_error("euler", 0.01))
