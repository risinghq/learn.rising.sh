import math


def tail_pressure(rho, rc):
    return 16 / 3 * math.pi * rho**2 * (rc**-9 - rc**-3)
