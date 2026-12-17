def adaptive_simpson(f, a, b, tol):
    return refine(f, a, b, tol, 50)


def simpson(f, a, b):
    return (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b))


def refine(f, a, b, tol, depth):
    m = (a + b) / 2
    whole, left, right = simpson(f, a, b), simpson(f, a, m), simpson(f, m, b)
    change = left + right - whole
    if depth == 0 or abs(change) <= 15 * tol:
        return left + right + change / 15
    return refine(f, a, m, tol / 2, depth - 1) + refine(f, m, b, tol / 2, depth - 1)
