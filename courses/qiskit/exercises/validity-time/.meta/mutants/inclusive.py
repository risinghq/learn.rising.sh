def validity_time(times, reference, measured, tol):
    for t, ref, meas in zip(times, reference, measured):
        if abs(meas - ref) >= tol:
            return float(t)
    return None
