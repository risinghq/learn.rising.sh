def acceleration(x, y):
    r3 = (x * x + y * y) ** 1.5
    return -x / r3, -y / r3


def orbit(x, y, vx, vy, dt, steps):
    ax, ay = acceleration(x, y)
    for _ in range(steps):
        vx += 0.5 * dt * ax
        vy += 0.5 * dt * ay
        x += dt * vx
        y += dt * vy
        ax, ay = acceleration(x, y)
        vx += 0.5 * dt * ax
        vy += 0.5 * dt * ay
    return x, y, vx, vy


print(orbit(1.0, 0.0, 0.0, 1.0, 0.01, 628))
