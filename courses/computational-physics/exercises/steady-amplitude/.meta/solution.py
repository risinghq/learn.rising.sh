import math


def steady_amplitude(w, b):
    dt = 0.01

    def acc(t, x, v):
        return -x - b * v + math.cos(w * t)

    t, x, v = 0.0, 0.0, 0.0
    peak = 0.0
    for _ in range(30000):
        k1x, k1v = v, acc(t, x, v)
        k2x, k2v = v + dt / 2 * k1v, acc(t + dt / 2, x + dt / 2 * k1x, v + dt / 2 * k1v)
        k3x, k3v = v + dt / 2 * k2v, acc(t + dt / 2, x + dt / 2 * k2x, v + dt / 2 * k2v)
        k4x, k4v = v + dt * k3v, acc(t + dt, x + dt * k3x, v + dt * k3v)
        x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x)
        v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        t += dt
        if t > 200:
            peak = max(peak, abs(x))
    return peak


print(steady_amplitude(1.0, 0.2))
