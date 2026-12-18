import math


def box_count(points, size):
    return len({(int(x / size), int(y / size)) for x, y in points})
