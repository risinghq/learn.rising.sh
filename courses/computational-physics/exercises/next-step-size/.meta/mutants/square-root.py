def next_step_size(h, error, tol):
    factor = 0.9 * (tol / error) ** 0.5
    return h * min(5.0, max(0.2, factor))
