def kahan_sum(values):
    total = 0.0
    for x in values:
        lost = 0.0
        y = x - lost
        t = total + y
        lost = (t - total) - y
        total = t
    return total
