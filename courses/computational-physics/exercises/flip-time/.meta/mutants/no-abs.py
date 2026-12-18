import math


def flip_time(times, angles):
    for t, angle in zip(times, angles):
        if angle > math.pi:
            return t
    return None
