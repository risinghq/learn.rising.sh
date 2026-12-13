def euler(x, v, dt, steps):
    for _ in range(steps):
        v -= dt * x
        x += dt * v
    return x, v


print(euler(1.0, 0.0, 0.1, 100))
