def kahan_sum(values):
    total = 0.0
    lost = 0.0
    for x in values:
        y = x - lost
        t = total + y
        lost = (t - total) - y
        total = t
    return total
