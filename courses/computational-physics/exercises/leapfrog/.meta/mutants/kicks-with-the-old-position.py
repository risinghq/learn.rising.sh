def leapfrog(x, v, dt, steps):
    for _ in range(steps):
        a = -x
        v += 0.5 * dt * a
        x += dt * v
        v += 0.5 * dt * a
    return x, v


print(leapfrog(1.0, 0.0, 0.1, 1))
