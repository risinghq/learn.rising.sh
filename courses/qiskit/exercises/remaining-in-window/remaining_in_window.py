from datetime import date


def remaining(uses, today, cap=600):
    today = date.fromisoformat(today)
    spent = sum(seconds for day, seconds in uses)
    return cap - spent
