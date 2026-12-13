import math


def qpu_time(eps, va, a=0.004, alpha=0.35, b=60.0):
    # TODO: the variable part grows as 1 / eps squared.
    return a * math.exp(alpha * va) / eps + b
