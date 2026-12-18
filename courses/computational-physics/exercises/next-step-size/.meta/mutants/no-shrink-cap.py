def next_step_size(h, error, tol):
    factor = 0.9 * (tol / error) ** 0.2
    return h * min(5.0, factor)
