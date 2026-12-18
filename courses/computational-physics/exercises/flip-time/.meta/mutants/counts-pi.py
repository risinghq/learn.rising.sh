import math


def flip_time(times, angles):
    for t, angle in zip(times, angles):
        if abs(angle) >= math.pi:
            return t
    return None
