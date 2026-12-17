def secant(f, x0, x1, tol, limit):
    f0, f1 = f(x0), f(x1)
    for _ in range(limit):
        if f1 == 0:
            return x1
        if f1 == f0:
            raise ValueError("the secant is flat")
        step = f1 * (x1 - x0) / (f1 - f0)
        x0, f0 = x1, f1
        x1 += step
        if abs(step) < tol:
            return x1
        f1 = f(x1)
    raise ValueError("no convergence")
