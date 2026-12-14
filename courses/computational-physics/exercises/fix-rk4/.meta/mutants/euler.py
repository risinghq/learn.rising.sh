def rk4_step(f, y, dt):
    k1 = f(y)
    return [a + dt * b for a, b in zip(y, k1)]


print(rk4_step(lambda y: [y[0]], [1.0], 0.1))
