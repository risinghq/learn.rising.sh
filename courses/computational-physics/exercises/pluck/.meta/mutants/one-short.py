def wave_step(prev, cur, courant):
    c2 = courant**2
    new = cur[:]
    for i in range(1, len(cur) - 1):
        new[i] = 2 * cur[i] - prev[i] + c2 * (cur[i + 1] - 2 * cur[i] + cur[i - 1])
    return new


def pluck(steps, courant, points=21):
    mid = points // 2
    start = [min(i, points - 1 - i) / mid for i in range(points)]
    c2 = courant**2
    first = start[:]
    for i in range(1, points - 1):
        first[i] = start[i] + c2 / 2 * (start[i + 1] - 2 * start[i] + start[i - 1])
    if steps == 0:
        return start
    prev, cur = start, first
    for _ in range(steps - 2):
        prev, cur = cur, wave_step(prev, cur, courant)
    return cur
