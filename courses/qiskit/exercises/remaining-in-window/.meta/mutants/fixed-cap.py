from datetime import date


def remaining(uses, today, cap=600):
    today = date.fromisoformat(today)
    spent = sum(seconds for day, seconds in uses if (today - date.fromisoformat(day)).days < 28)
    return 600 - spent
