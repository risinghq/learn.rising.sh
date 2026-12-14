import math


def lorenz(state, sigma=10.0, rho=28.0, beta=8 / 3):
    x, y, z = state
    return [sigma * (y - x), x * (rho - z) - y, x * y - beta * z]


def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    k3 = f(shifted(y, k2, 0.5 * dt))
    k4 = f(shifted(y, k3, dt))
    return [a + dt / 6 * (b + 2 * c + 2 * d + e) for a, b, c, d, e in zip(y, k1, k2, k3, k4)]


def divergence_time(eps, dt=0.01, limit=1.0):
    a = [1.0, 1.0, 1.0]
    b = [1.0 + eps, 1.0, 1.0]
    step = 0
    while True:
        a = rk4_step(lorenz, a, dt)
        b = rk4_step(lorenz, b, dt)
        step += 1
        if math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b))) >= 2 * limit:
            return step * dt


print(divergence_time(1e-6))
