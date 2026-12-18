def ring_down(b, t):
    dt = 0.01

    def acc(x, v):
        return -x - b * v

    x, v = 1.0, 0.0
    for _ in range(round(t / dt)):
        x, v = x + dt * v, v + dt * acc(x, v)
    return 0.5 * (x * x + v * v)


print(ring_down(0.05, 40))
