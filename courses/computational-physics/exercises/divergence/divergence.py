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
    # your code here
    return 0.0


print(divergence_time(1e-6))
