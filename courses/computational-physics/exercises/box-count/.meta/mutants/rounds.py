import math


def box_count(points, size):
    return len({(round(x / size), round(y / size)) for x, y in points})
