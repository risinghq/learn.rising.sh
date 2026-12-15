def bisect(f, a, b, tol):
    if f(a) * f(b) > 0:
        raise ValueError("f must change sign on [a, b]")
    lo, hi = a, b
    while hi - lo > tol:
        mid = (lo + hi) / 2
        if f(lo) * f(mid) <= 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2
