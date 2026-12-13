import math


def period(theta0, dt=0.001):
    theta, omega, t = theta0, 0.0, 0.0
    while True:
        omega -= 0.5 * dt * math.sin(theta)
        new = theta + dt * omega
        omega -= 0.5 * dt * math.sin(new)
        t += dt
        if new <= 0:
            crossing = t - dt + dt * theta / (theta - new)
            return 4 * crossing
        theta = new


print(period(0.5))
