def adaptive_simpson(f, a, b, tol):
    fa, fm, fb = f(a), f((a + b) / 2), f(b)
    return refine(f, a, b, fa, fm, fb, (b - a) / 6 * (fa + 4 * fm + fb), tol, 50)


def refine(f, a, b, fa, fm, fb, whole, tol, depth):
    m = (a + b) / 2
    flm, frm = f((a + m) / 2), f((m + b) / 2)
    left = (m - a) / 6 * (fa + 4 * flm + fm)
    right = (b - m) / 6 * (fm + 4 * frm + fb)
    change = left + right - whole
    if depth == 0 or abs(change) <= 15 * tol:
        return left + right + change / 15
    return refine(f, a, m, fa, flm, fm, whole, tol / 2, depth - 1) + refine(
        f, m, b, fm, frm, fb, right, tol / 2, depth - 1
    )
