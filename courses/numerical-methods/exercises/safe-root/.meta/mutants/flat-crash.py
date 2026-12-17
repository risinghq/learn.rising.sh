def safe_root(f, df, a, b, tol):
    fa, fb = f(a), f(b)
    if fa * fb > 0:
        raise ValueError("f(a) and f(b) have the same sign")
    x = (a + b) / 2
    while b - a > tol:
        fx = f(x)
        if fx == 0:
            return x
        if (fa < 0) == (fx < 0):
            a, fa = x, fx
        else:
            b = x
        new = x - fx / df(x)
        if not a < new < b:
            new = (a + b) / 2
        if abs(new - x) < tol:
            return new
        x = new
    return x
