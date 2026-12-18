def kahan_sum(values):
    total = 0.0
    lost = 0.0
    for x in values:
        t = total + x
        lost = (t - total) - x
        total = t
    return total
