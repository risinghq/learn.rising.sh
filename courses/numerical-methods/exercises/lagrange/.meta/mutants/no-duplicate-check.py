def lagrange(xs, ys, x):
    total = 0.0
    for i in range(len(xs)):
        term = ys[i]
        for j in range(len(xs)):
            if j != i and xs[i] != xs[j]:
                term *= (x - xs[j]) / (xs[i] - xs[j])
        total += term
    return total
