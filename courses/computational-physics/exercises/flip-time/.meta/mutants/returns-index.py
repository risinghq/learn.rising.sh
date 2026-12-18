import math


def flip_time(times, angles):
    for i, angle in enumerate(angles):
        if abs(angle) > math.pi:
            return i
    return None
