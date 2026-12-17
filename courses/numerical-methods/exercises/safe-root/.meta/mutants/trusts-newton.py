def safe_root(f, df, a, b, tol):
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) have the same sign")
    x = (a + b) / 2
    for _ in range(200):
        fx = f(x)
        if fx == 0:
            return x
        step = fx / df(x)
        x -= step
        if abs(step) < tol:
            return x
    return x
