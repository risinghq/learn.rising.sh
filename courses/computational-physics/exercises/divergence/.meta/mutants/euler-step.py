import math


def lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = state
    return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z]


def rk4_step(f, y, dt):
    k = f(y)
    return [a + dt * b for a, b in zip(y, k)]


def divergence_time(eps, dt=0.01, limit=1.0):
    a = [1.0, 1.0, 1.0]
    b = [1.0 + eps, 1.0, 1.0]
    step = 0
    while True:
        a = rk4_step(lorenz, a, dt)
        b = rk4_step(lorenz, b, dt)
        step += 1
        if math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b))) >= limit:
            return step * dt


print(divergence_time(1e-6))
