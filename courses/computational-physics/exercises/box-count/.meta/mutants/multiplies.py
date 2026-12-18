import math


def box_count(points, size):
    return len({(math.floor(x * size), math.floor(y * size)) for x, y in points})
