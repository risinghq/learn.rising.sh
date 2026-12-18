def velocity_verlet(x, v, dt, accel):
    v_new = v + accel(x) * dt
    x_new = x + v_new * dt
    return x_new, v_new
