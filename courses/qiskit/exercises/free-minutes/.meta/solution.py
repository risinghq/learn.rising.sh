def free_minutes(uses, today, cap=10):
    consumed = sum(minutes for day, minutes in uses if 0 <= today - day < 28)
    return cap - consumed


print(free_minutes([(0, 3), (10, 2), (30, 1)], 31))
