def velocity_verlet(x, v, dt, accel):
    a = accel(x)
    x_new = x + v * dt + a * dt**2 / 2
    v_new = v + accel(x_new) * dt
    return x_new, v_new
