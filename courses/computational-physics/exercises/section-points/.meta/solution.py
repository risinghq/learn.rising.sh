from math import cos, pi, sin

ALPHA = 0.2
DRIVE = 0.666


def accel(f, t, theta, omega):
    return -sin(theta) - ALPHA * omega + f * cos(DRIVE * t)


def rk4(f, t, theta, omega, dt):
    k1t, k1w = omega, accel(f, t, theta, omega)
    k2t, k2w = omega + dt / 2 * k1w, accel(f, t + dt / 2, theta + dt / 2 * k1t, omega + dt / 2 * k1w)
    k3t, k3w = omega + dt / 2 * k2w, accel(f, t + dt / 2, theta + dt / 2 * k2t, omega + dt / 2 * k2w)
    k4t, k4w = omega + dt * k3w, accel(f, t + dt, theta + dt * k3t, omega + dt * k3w)
    return (
        theta + dt / 6 * (k1t + 2 * k2t + 2 * k3t + k4t),
        omega + dt / 6 * (k1w + 2 * k2w + 2 * k3w + k4w),
    )


def section_points(f):
    period = 2 * pi / DRIVE
    dt = period / 200
    t, theta, omega = 0.0, 0.2, 0.0
    seen = set()
    for n in range(100):
        for _ in range(200):
            theta, omega = rk4(f, t, theta, omega, dt)
            t += dt
        if n >= 60:
            wrapped = (theta + pi) % (2 * pi) - pi
            seen.add((round(wrapped, 2), round(omega, 2)))
    return len(seen)
