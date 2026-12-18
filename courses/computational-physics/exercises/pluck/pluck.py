def wave_step(prev, cur, courant):
    c2 = courant**2
    new = cur[:]
    for i in range(1, len(cur) - 1):
        new[i] = 2 * cur[i] - prev[i] + c2 * (cur[i + 1] - 2 * cur[i] + cur[i - 1])
    return new


def pluck(steps, courant, points=21):
    return []
