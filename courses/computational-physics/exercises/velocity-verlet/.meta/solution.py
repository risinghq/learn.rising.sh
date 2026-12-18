def velocity_verlet(x, v, dt, accel):
    a = accel(x)
    x_new = x + v * dt + a * dt**2 / 2
    a_new = accel(x_new)
    v_new = v + (a + a_new) * dt / 2
    return x_new, v_new
