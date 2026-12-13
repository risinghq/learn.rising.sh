import math


def reachable_precision(t_max, va, a=0.004, alpha=0.35, b=60.0):
    if t_max <= b:
        raise ValueError("the budget does not cover the fixed cost")
    return math.sqrt(a * math.exp(alpha * va) / (t_max - b))
