from math import pi, sin


def sine_coefficient(f, n, slices=2000):
    h = 2 * pi / slices
    total = 0.0
    for i in range(slices):
        t = -pi + i * h
        total += f(t) * sin(n * t) * h
    return round(total / pi, 4)
