import math


def tail_pressure(rho, rc):
    return 16 / 3 * rho**2 * (2 / 3 * rc**-9 - rc**-3)
