def validity_time(times, reference, measured, tol):
    for t, ref, meas in zip(times, reference, measured):
        if abs(meas - ref) > tol:
            return float(t)
    return None


print(validity_time([0, 1, 2, 3], [1, 1, 1, 1], [1, 0.95, 0.8, 0.5], 0.1))
