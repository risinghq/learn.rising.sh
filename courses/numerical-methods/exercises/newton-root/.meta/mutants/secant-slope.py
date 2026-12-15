def newton(f, df, x0, tol, limit):
    x = x0
    for _ in range(limit):
        slope = (f(x + 1e-3) - f(x)) / 1e-3
        if slope == 0:
            raise ValueError("the slope is zero")
        step = f(x) / slope
        x -= step
        if abs(step) < tol:
            return x
    raise ValueError("no convergence")
