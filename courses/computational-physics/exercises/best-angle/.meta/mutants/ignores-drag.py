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
    def f(t, s):
        x, y, vx, vy = s
        speed = math.hypot(vx, vy)
        return [vx, vy, -c * speed * vx, -G - c * speed * vy]

    a = math.radians(angle)
    s = [0.0, 0.0, v0 * math.cos(a), v0 * math.sin(a)]
    t = 0.0
    while True:
        new = rk4_step(f, t, s, dt)
        if new[1] < 0:
            frac = s[1] / (s[1] - new[1])
            return s[0] + frac * (new[0] - s[0])
        s, t = new, t + dt


def best_angle(c):
    return max(range(1, 90), key=lambda angle: landing_range(angle, 0.0))
