import math


def tail_pressure(rho, rc):
    return 8 / 3 * math.pi * rho**2 * (2 / 3 * rc**-9 - rc**-3)
