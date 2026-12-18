import math

G = 9.8


def rk4_step(f, t, y, dt):
    def shifted(y, k, h):
        return [a + h * b for a, b in zip(y, k)]

    k1 = f(t, y)
    k2 = f(t + dt / 2, shifted(y, k1, dt / 2))
    k3 = f(t + dt / 2, shifted(y, k2, dt / 2))
    k4 = f(t + dt, shifted(y, k3, dt))
    return [
        a + dt / 6 * (p + 2 * q + 2 * r + s)
        for a, p, q, r, s in zip(y, k1, k2, k3, k4)
    ]


def landing_range(angle, c, v0=10.0, dt=0.01):
    # your code here
    return 0.0


print(round(landing_range(45, 0.05), 2))
