def lagrange(xs, ys, x):
    if len(set(xs)) != len(xs):
        raise ValueError("xs must be distinct")
    total = 0.0
    for i in range(len(xs)):
        term = ys[i]
        for j in range(len(xs)):
            if j != i:
                term *= (x - xs[i]) / (xs[j] - xs[i])
        total += term
    return total
