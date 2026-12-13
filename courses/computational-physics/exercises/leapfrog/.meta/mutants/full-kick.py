def leapfrog(x, v, dt, steps):
    for _ in range(steps):
        v -= dt * x
        x += dt * v
    return x, v


print(leapfrog(1.0, 0.0, 0.1, 1))
