import math


def final_error(method, dt):
    x, v = 1.0, 0.0
    for _ in range(round(1 / dt)):
        if method == "euler":
            x, v = x + dt * v, v - dt * x
        else:
            v -= 0.5 * dt * x
            x += dt * v
            v -= 0.5 * dt * x
    return abs(x - math.cos(1))


def observed_order(method, dt=0.01):
    coarse = final_error(method, dt)
    fine = final_error(method, dt / 2)
    return math.log10(coarse / fine)


print(observed_order("euler"))
