from math import prod


def weights(xs):
    return [
        1 / prod(xi - xj for j, xj in enumerate(xs) if j != i)
        for i, xi in enumerate(xs)
    ]


def evaluate(xs, ys, w, x):
    top = bottom = 0.0
    for xi, yi, wi in zip(xs, ys, w):
        if x == xi:
            return yi
        t = wi / (x - xi)
        top += t * yi
        bottom += t
    return top / bottom
