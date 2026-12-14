def rk4_step(f, y, dt):
    # your code here
    return list(y)


print(rk4_step(lambda y: [y[0]], [1.0], 0.1))
