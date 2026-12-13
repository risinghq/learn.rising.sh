def acceleration(x, y):
    r3 = (x * x + y * y) ** 1.5
    return -x / r3, -y / r3


def orbit(x, y, vx, vy, dt, steps):
    for _ in range(steps):
        ax, ay = acceleration(x, y)
        x, y = x + dt * vx, y + dt * vy
        vx, vy = vx + dt * ax, vy + dt * ay
    return x, y, vx, vy


print(orbit(1.0, 0.0, 0.0, 1.0, 0.01, 628))
