def shifted(y, k, h):
    return [a + h * b for a, b in zip(y, k)]


def rk4_step(f, y, dt):
    k1 = f(y)
    k2 = f(shifted(y, k1, 0.5 * dt))
    return shifted(y, k2, dt)


print(rk4_step(lambda y: [y[0]], [1.0], 0.1))
