def euler(x, v, dt, steps):
    for _ in range(steps):
        x += dt * v
        v -= dt * x
    return x, v


print(euler(1.0, 0.0, 0.1, 100))
