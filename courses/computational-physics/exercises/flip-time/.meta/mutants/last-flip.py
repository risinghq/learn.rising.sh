import math


def flip_time(times, angles):
    found = None
    for t, angle in zip(times, angles):
        if abs(angle) > math.pi:
            found = t
    return found
