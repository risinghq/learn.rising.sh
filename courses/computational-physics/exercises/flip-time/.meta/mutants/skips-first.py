import math


def flip_time(times, angles):
    for t, angle in list(zip(times, angles))[1:]:
        if abs(angle) > math.pi:
            return t
    return None
