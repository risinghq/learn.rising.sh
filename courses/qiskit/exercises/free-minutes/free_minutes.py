def free_minutes(uses, today, cap=10):
    consumed = 0   # TODO: add up the minutes of the uses inside the 28-day window
    return cap - consumed


print(free_minutes([(0, 3), (10, 2), (30, 1)], 31))
