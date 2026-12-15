def newton(f, df, x0, tol, limit):
    x = x0
    for _ in range(limit):
        step = f(x) / df(x)
        x -= step
        if abs(step) < tol:
            return x
    raise ValueError("no convergence")
