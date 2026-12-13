def acceleration(x, y):
    r2 = x * x + y * y
    return -x / r2, -y / r2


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
