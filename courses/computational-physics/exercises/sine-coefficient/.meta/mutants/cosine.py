from math import cos, pi


def sine_coefficient(f, n, slices=2000):
    h = 2 * pi / slices
    total = 0.0
    for i in range(slices):
        t = -pi + (i + 0.5) * h
        total += f(t) * cos(n * t) * h
    return round(total / pi, 4)
